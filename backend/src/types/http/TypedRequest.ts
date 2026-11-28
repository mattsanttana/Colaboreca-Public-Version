import type { Request } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';

export type TypedRequest<Body> = Request<ParamsDictionary, unknown, Body>;
