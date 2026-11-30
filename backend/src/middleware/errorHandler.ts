import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // If it's a Zod schema validation error
  if (err instanceof ZodError) {
    const errorDetails = err.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    res.status(400).json({
      success: false,
      error: `Validation error: ${errorDetails}`,
    });
    return;
  }

  // Payload too large error
  if (err.type === 'entity.too.large' || err.status === 413) {
    res.status(413).json({
      success: false,
      error: 'Image is too large. Please use an image under 10MB.',
    });
    return;
  }

  // Generic or vision API error (sanitize: do not expose internal stack or secrets)
  console.error('[Backend Error Handler]:', err?.message || err);

  const safeMessage = typeof err.message === 'string' && !err.message.includes('key=') && !err.message.includes('API_KEY')
    ? err.message
    : 'An error occurred while processing the request.';

  res.status(err.status || 500).json({
    success: false,
    error: safeMessage,
  });
}
