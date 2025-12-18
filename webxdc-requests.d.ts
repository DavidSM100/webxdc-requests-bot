export interface RequestData {
  /** This id will be sent with the response so you can know to which request it corresponds */
  id?: string;

  /** Request URL */
  url: string;

  /** Request method, default is "GET" */
  method?: string;

  /** Request headers */
  headers?: [string, string][] | Record<string, string>;

  /** Request body, it should be a utf-8 string if requestBodyEncoding is "utf-8", otherwise it should be base64-encoded string */
  body?: string;

  /** If set to "utf-8" the request body should be a utf-8 string, otherwise base64-encoded string */
  requestBodyEncoding?: "utf-8" | "base64";

  /** If set to "utf-8" the response will be a utf-8 string, otherwise base64-encoded string */
  responseBodyEncoding?: "utf-8" | "base64";

  /** Whether to send the response headers, defaults to `true` */
  sendHeaders?: boolean;

  /** Whether to send the response body, defaults to `true` */
  sendBody?: boolean;
}

export interface ResponseData {
  /** The same id as received in the request data */
  id?: string;

  /** The error string if there was an error while making the request, if this is set then only `id` will be included in the response */
  error?: string;

  /** Response url, this may be different to the request url if there was a redirection */
  url?: string;

  /** HTTP status code */
  status?: number;

  /** Response headers */
  headers?: [string, string][];

  /** Response body, if `responseBodyEncoding` was set to "utf-8" in the request then this will be a utf-8 string, otherwise a base64-encoded string */
  body?: string;
}
