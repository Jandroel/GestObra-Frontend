import { HttpParams } from '@angular/common/http';

type HttpParamValue = string | number | boolean | null | undefined;

export function toHttpParams<T extends object>(values: T): HttpParams {
  let params = new HttpParams();
  Object.entries(values).forEach(([key, value]) => {
    if (isHttpParamValue(value) && value !== undefined && value !== null && value !== '') {
      params = params.set(key, String(value));
    }
  });
  return params;
}

function isHttpParamValue(value: unknown): value is HttpParamValue {
  return ['string', 'number', 'boolean', 'undefined'].includes(typeof value) || value === null;
}
