export interface Success<T> {
  ok: true;
  value: T;
}

export interface Failure<E> {
  ok: false;
  error: E;
}

export type Result<T, E = Error> = Success<T> | Failure<E>;

export const ok = <T>(value: T): Success<T> => ({
  ok: true,
  value,
});

export const err = <E>(error: E): Failure<E> => ({
  ok: false,
  error,
});
