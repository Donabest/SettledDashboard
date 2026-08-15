import type { NextFunction, Request, Response } from "express";

export const catchAsync = <T>(
  fn: (req: Request<T>, res: Response, next: NextFunction) => Promise<unknown>,
) => {
  return (req: Request<T>, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
};
