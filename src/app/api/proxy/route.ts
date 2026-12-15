import * as cheerio from 'cheerio';
import { fetchHtml } from '@/lib/fetchHtml';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { getWorkspaceAccessGate } from '@/lib/security/studioGate';
import { isUrlAllowedForWorkspaceDomain } from '@/lib/security/domainGuard';

export async function GET(request: Request) {
  const ctx = await getActiveWorkspace();
  if (!ctx) {
    return new Response('Authentication required', { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get('url');
  const staticDom = searchParams.get('static') === '1';

  if (!targetUrl) {
    return new Response('URL parameter is missing', { status: 400 });
  }

  const gate = await getWorkspaceAccessGate();
  const canPreview = Boolean(gate.basicOnboardingCompleted && gate.primaryRootDomain);
  if ((!gate.studioUnlocked && !canPreview) || !gate.primaryRootDomain) {
    return new Response(
      gate.blockReasonMessage || 'Visual Studio is locked until onboarding, domain verification, and 90% AI readiness are complete.',
      { status: 403 }
    );
  }

  const domainMatch = isUrlAllowedForWorkspaceDomain(targetUrl, gate.primaryRootDomain);
  if (!domainMatch.allowed) {
    return new Response(domainMatch.reason || 'URL is outside the workspace primary root domain.', {
      status: 403,
    });
  }

  try {
    let cleanUrl = targetUrl.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = `https://${cleanUrl}`;
    }

    const { html: rawHtml, status } = await fetchHtml(cleanUrl);

    if (status >= 400) {
      return new Response(
        `<html><body style="background:#08090a;color:#8a8f98;font-family:system-ui,sans-serif;padding:2.5rem">
          <h2 style="color:#f43f5e;margin:0 0 0.5rem">HTTP ${status}</h2>
          <p style="margin:0;font-size:0.875rem">Target site returned status ${status} for ${cleanUrl}.</p>
        </body></html>`,
        { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      );
    }
    const $ = cheerio.load(rawHtml);
    if (staticDom) {
      // Static DOM mode: strip target page <script> tags so hostname-lock / anti-clone JS
      // cannot hijack the Studio canvas while preserving HTML, CSS, fonts, and images.
      $('script').remove();
    }
    const urlObj = new URL(cleanUrl);
    const origin = urlObj.origin;

    // ── Rewrite asset URLs so CSS, images, fonts, and scripts resolve ──────
    $('link, script, img, source, iframe, embed, video, audio').each((_, element) => {
      const attrs = ['src', 'href', 'srcset', 'data-src', 'poster'];
      attrs.forEach((attr) => {
        const raw = $(element).attr(attr);
        if (!raw) return;
        const value = raw.trim();

        if (attr === 'srcset') {
          const rewrittenSrcset = value
            .split(',')
            .map((part) => {
              const [u, desc] = part.trim().split(/\s+/, 2);
              if (!u) return part;
              let resolved = u;
              if (u.startsWith('//')) resolved = `https:${u}`;
              else if (u.startsWith('/')) resolved = `${origin}${u}`;
              else if (!/^https?:\/\//i.test(u) && !u.startsWith('data:')) {
                try { resolved = new URL(u, cleanUrl).toString(); } catch {}
              }
              return desc ? `${resolved} ${desc}` : resolved;
            })
            .join(', ');
          $(element).attr(attr, rewrittenSrcset);
          return;
        }

        if (value.startsWith('//')) {
          $(element).attr(attr, `https:${value}`);
        } else if (value.startsWith('/') && !value.startsWith('//')) {
          $(element).attr(attr, `${origin}${value}`);
        } else if (
          !/^https?:\/\//i.test(value) &&
          !value.startsWith('data:') &&
          !value.startsWith('#') &&
          !value.startsWith('javascript:')
        ) {
          try {
            $(element).attr(attr, new URL(value, cleanUrl).toString());
          } catch {}
        }
      });
    });

    // ── Rewrite inline CSS background url(...) ─────────────────────────────
    $('[style]').each((_, element) => {
      const style = $(element).attr('style');
      if (style && style.includes('url(')) {
        const rewritten = style.replace(/url\(['"]?([^'")\s]+)['"]?\)/g, (match, p) => {
          const trimmed = p.trim();
          if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:')) return match;
          if (trimmed.startsWith('//')) return `url(https:${trimmed})`;
          if (trimmed.startsWith('/')) return `url(${origin}${trimmed})`;
          try { return `url(${new URL(trimmed, cleanUrl).toString()})`; } catch { return match; }
        });
        $(element).attr('style', rewritten);
      }
    });

    // ── Annotate anchor links for Surf Mode navigation ─────────────────────
    $('a[href]').each((_, el) => {
      const href = ($(el).attr('href') || '').trim();
      if (!href || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }
      if (href.startsWith('#')) {
        $(el).attr('data-proxy-hash', href);
        return;
      }
      let absoluteHref = href;
      if (href.startsWith('//')) absoluteHref = `https:${href}`;
      else if (href.startsWith('/')) absoluteHref = `${origin}${href}`;
      else if (!/^https?:\/\//i.test(href)) {
        try { absoluteHref = new URL(href, cleanUrl).toString(); } catch { return; }
      }
      $(el).attr('data-proxy-href', absoluteHref);
    });

    // ── Inject Surf + Audit runtime bridge ─────────────────────────────────
    const injectionScript = `
      <script>
        (function() {
          'use strict';
          var auditMode = false;
          var lastHighlighted = null;
          var targetOrigin = ${JSON.stringify(origin)};
          var targetPageUrl = ${JSON.stringify(cleanUrl)};

          var styleEl = document.createElement('style');
          styleEl.id = '__affynk_audit_style';
          document.head.appendChild(styleEl);

          var badgeEl = document.createElement('div');
          badgeEl.id = '__affynk_hover_badge';
          badgeEl.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;display:none;background:#09090b;color:#34d399;border:1px solid rgba(16,185,129,0.5);font:700 10px/1.2 ui-monospace,monospace;padding:3px 7px;border-radius:6px;box-shadow:0 6px 20px rgba(0,0,0,0.45);';
          document.documentElement.appendChild(badgeEl);

          function getSelector(el) {
            var s = el.tagName.toLowerCase();
            if (el.id) return s + '#' + el.id;
            if (el.className && typeof el.className === 'string') {
              var cls = el.className.trim().split(/\\s+/).filter(function(c) { return c && c.indexOf('__affynk') !== 0; })[0];
              if (cls) return s + '.' + cls;
            }
            return s;
          }

          function updateAuditStyle(active) {
            styleEl.textContent = active ? \`
              * { cursor: crosshair !important; }
              .__affynk_hover {
                outline: 2px solid #10b981 !important;
                outline-offset: 2px !important;
                background-color: rgba(16,185,129,0.08) !important;
              }
            \` : '';
            if (!active) {
              badgeEl.style.display = 'none';
            }
          }

          function resolveSemanticEl(raw) {
            if (!raw || !raw.tagName) return raw;
            var t = raw.tagName.toLowerCase();
            if (t === 'span' || t === 'strong' || t === 'em' || t === 'b' || t === 'i' || t === 'small' || t === 'svg' || t === 'path') {
              var parent = raw.closest && raw.closest('h1, h2, h3, h4, p, a, button, label');
              if (parent) return parent;
            }
            return raw;
          }

          document.addEventListener('mouseover', function(e) {
            if (!auditMode) return;
            if (lastHighlighted && lastHighlighted !== e.target) {
              lastHighlighted.classList.remove('__affynk_hover');
            }
            var el = resolveSemanticEl(e.target);
            if (el && el !== document.body && el !== document.documentElement && el !== badgeEl) {
              el.classList.add('__affynk_hover');
              lastHighlighted = el;
              var rect = el.getBoundingClientRect();
              badgeEl.textContent = getSelector(el);
              badgeEl.style.display = 'block';
              badgeEl.style.left = Math.max(4, Math.min(window.innerWidth - 160, rect.left)) + 'px';
              badgeEl.style.top = Math.max(4, rect.top - 22) + 'px';
            }
          }, true);

          document.addEventListener('mouseout', function() {
            if (!auditMode) return;
            if (lastHighlighted) {
              lastHighlighted.classList.remove('__affynk_hover');
              lastHighlighted = null;
            }
            badgeEl.style.display = 'none';
          }, true);

          document.addEventListener('click', function(e) {
            if (auditMode) {
              e.preventDefault();
              e.stopPropagation();
              var el = resolveSemanticEl(e.target);
              document.querySelectorAll('[data-affynk-node="999"]').forEach(function(prev) {
                prev.removeAttribute('data-affynk-node');
              });
              if (el && el.setAttribute) el.setAttribute('data-affynk-node', '999');
              var text = (el.innerText || el.value || el.alt || el.textContent || '').trim();
              var tag = el.tagName.toLowerCase();
              var inHeader = !!(el.closest && el.closest('header, [role="banner"]'));
              var inFooter = !!(el.closest && el.closest('footer, [role="contentinfo"]'));
              var inNav = !!(el.closest && el.closest('nav, [role="navigation"]'));
              var inForm = !!(el.closest && el.closest('form'));
              var isButton = tag === 'button' || (el.getAttribute && el.getAttribute('role') === 'button');
              var isLink = tag === 'a' || !!(el.closest && el.closest('a'));

              var section = 'main';
              if (inFooter) section = 'footer';
              else if (inHeader) section = 'header';
              else {
                var secEl = el.closest && el.closest('section');
                var secText = secEl ? (secEl.id + ' ' + (secEl.className || '')).toLowerCase() : '';
                if (secText.indexOf('pricing') !== -1) section = 'pricing';
                else if (secText.indexOf('faq') !== -1) section = 'faq';
                else if (secText.indexOf('hero') !== -1 || (el.getBoundingClientRect && el.getBoundingClientRect().top < 520)) section = 'hero';
                else if (secText.indexOf('feature') !== -1) section = 'features';
              }

              window.parent.postMessage({
                type: 'PROXY_NODE_INTERCEPTED',
                payload: {
                  selector: getSelector(el),
                  tagName: el.tagName,
                  text: text.substring(0, 500),
                  section: section,
                  inHeader: inHeader,
                  inFooter: inFooter,
                  inNav: inNav,
                  inForm: inForm,
                  isButton: isButton,
                  isLink: isLink
                }
              }, '*');
              return;
            }

            // Surf mode: smooth scroll for #hash links, proxy-navigate for page links
            var anchor = e.target && e.target.closest ? e.target.closest('a') : null;
            if (!anchor) return;

            var hashAttr = anchor.getAttribute('data-proxy-hash');
            if (hashAttr) {
              e.preventDefault();
              var targetEl = hashAttr === '#' ? document.body : document.querySelector(hashAttr);
              if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
              return;
            }

            var proxyHref = anchor.getAttribute('data-proxy-href');
            if (proxyHref) {
              e.preventDefault();
              try {
                var parsed = new URL(proxyHref);
                var currentParsed = new URL(targetPageUrl);
                if (parsed.origin === currentParsed.origin && parsed.pathname === currentParsed.pathname && parsed.hash) {
                  var hashTarget = document.querySelector(parsed.hash);
                  if (hashTarget) {
                    hashTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    return;
                  }
                }
              } catch (_) {}
              window.parent.postMessage({
                type: 'SURF_NAVIGATE',
                payload: { url: proxyHref }
              }, '*');
            }
          }, true);

          window.addEventListener('message', function(e) {
            if (!e.data || !e.data.type) return;
            if (e.data.type === 'SET_MODE') {
              auditMode = e.data.mode === 'audit';
              updateAuditStyle(auditMode);
              if (!auditMode && lastHighlighted) {
                lastHighlighted.classList.remove('__affynk_hover');
                lastHighlighted = null;
              }
            }
            if (e.data.type === 'SCROLL_TO' && e.data.selector) {
              var target = document.querySelector(e.data.selector);
              if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            if (e.data.type === 'PATCH_NODE' && e.data.selector && typeof e.data.text === 'string') {
              var patchTarget = null;
              if (e.data.nodeId === 999) {
                patchTarget = document.querySelector('[data-affynk-node="999"]');
              }
              if (!patchTarget && e.data.nodeId !== 999) {
                try { patchTarget = document.querySelector(e.data.selector); } catch (_) {}
                if (!patchTarget && e.data.selector === '#hero-h1') patchTarget = document.querySelector('h1');
                if (!patchTarget && e.data.selector === '#feature-desc') patchTarget = document.querySelector('h2, p');
                if (!patchTarget && e.data.selector === '#secondary-desc') patchTarget = document.querySelectorAll('h2, p')[1];
                if (!patchTarget && e.data.selector === '#primary-cta') patchTarget = document.querySelector('a, button');
                if (patchTarget && patchTarget.getAttribute('data-affynk-node') === '999') {
                  patchTarget = null;
                }
              }
              if (patchTarget) {
                // Safe DOM patching: preserve <svg> icons if present, otherwise replace text cleanly
                var iconEl = patchTarget.querySelector && patchTarget.querySelector('svg');
                if (iconEl && patchTarget.children.length === 1) {
                  var clonedIcon = iconEl.cloneNode(true);
                  patchTarget.textContent = e.data.text + ' ';
                  patchTarget.appendChild(clonedIcon);
                } else {
                  patchTarget.textContent = e.data.text;
                }
                patchTarget.style.outline = '2px solid rgba(16,185,129,0.75)';
                patchTarget.style.outlineOffset = '3px';
                setTimeout(function() { patchTarget.style.outline = ''; }, 1400);
              }
            }
          });

          // Collect visible page sections so user can jump between sections in Surf mode
          var sections = [];
          var seenIds = {};
          document.querySelectorAll('section[id], main [id], h1[id], h2[id]').forEach(function(el) {
            if (sections.length >= 10) return;
            var id = el.id;
            if (!id || seenIds[id]) return;
            seenIds[id] = true;
            var label = (el.getAttribute('aria-label') || el.textContent || id).trim().replace(/\\s+/g, ' ').slice(0, 24);
            sections.push({ selector: '#' + id, label: label || id });
          });

          window.parent.postMessage({
            type: 'IFRAME_LOADED',
            payload: {
              url: targetPageUrl,
              title: document.title || targetOrigin,
              sections: sections
            }
          }, '*');
        })();
      </script>
    `;

    $('body').append(injectionScript);

    return new Response($.html(), {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Frame-Options': 'SAMEORIGIN',
        'Cache-Control': 'no-store',
      },
    });
  } catch (error: any) {
    return new Response(
      `<html><body style="background:#09090b;color:#a1a1aa;font-family:system-ui,sans-serif;padding:2.5rem">
        <h2 style="color:#f43f5e;margin:0 0 0.5rem">Proxy Error</h2>
        <p style="margin:0 0 0.5rem;font-size:0.875rem">${error?.message || 'Failed to load URL'}</p>
        <p style="margin:0;font-size:0.75rem;color:#52525b">Some sites restrict server-side fetching. Try another URL like https://example.com or https://stripe.com.</p>
      </body></html>`,
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}
