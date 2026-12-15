import { NextResponse } from 'next/server';
import { logServerError } from '@/lib/errors/logger';
import type { ErrorCode } from '@/lib/errors/registry';

export function apiErrorResponse(
  error: unknown,
  context: {
    route: string;
    operation: string;
    code?: ErrorCode;
    status?: number;
    userId?: string | null;
    workspaceId?: string | null;
  }
) {
  const resolved = logServerError({
    route: context.route,
    operation: context.operation,
    error,
    userId: context.userId,
    workspaceId: context.workspaceId,
  });

  const finalStatus = context.status ?? resolved.status;
  return NextResponse.json(
    {
      ok: false,
      code: context.code ?? resolved.code,
      title: resolved.title,
      error: resolved.message,
      why: resolved.why,
      nextStep: resolved.nextStep,
      retryable: resolved.retryable,
      requestId: resolved.requestId,
    },
    { status: finalStatus }
  );
}
