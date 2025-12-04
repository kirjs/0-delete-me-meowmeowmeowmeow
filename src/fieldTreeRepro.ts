// Minimal reproduction for GitHub issue #65535

/**
 * 📙 1. Setup, feel free to skip to "Current implementation"
 */
interface FieldState<TValue, Tkey = any> {
  readonly value: Signal<TValue>
  readonly ralue: Signal<TValue>
}

export type ReadonlyArrayLike<T> = Pick<
  ReadonlyArray<T>,
  number | 'length' | typeof Symbol.iterator
>;
interface CompatFieldState<TValue, Tkey = any> {
  readonly value: Signal<TValue>
}

interface AbstractControl<T = any> {
  value: T
}

interface Signal<T> {
  (): T;
  set(t: T): void;
}
 

 
type RecursiveType = (number | RecursiveType)[];

 
/**
 * 📙 2. Hybrid solution solution
 */

type MaybeFieldTreeHybrid<TModel, TKey extends string | number = string | number> =
  | (TModel & undefined)
  | FieldTreeHybrid<Exclude<TModel, undefined>, TKey>;

type IsAny<T> = 0 extends 1 & T ? true : false;

type IsAbstractControlModel<T> = IsAny<T> extends true
  ? false
  : [T] extends [AbstractControl]
    ? true
    : false;

type IsConcreteAbstractControl<T> = IsAny<T> extends true
  ? false
  : [AbstractControl<any>] extends [T]
    ? [T] extends [AbstractControl<any>]
      ? true
      : false
    : false;

type SubfieldsHybrid<TModel> = IsConcreteAbstractControl<TModel> extends true
  ? {}
  : {
      readonly [K in keyof TModel as TModel[K] extends Function ? never : K]: MaybeFieldTreeHybrid<
        TModel[K],
        string
      >;
    } & {
      [Symbol.iterator](): Iterator<[string, MaybeFieldTreeHybrid<TModel[keyof TModel], string>]>;
    };


export type FieldTreeHybrid<TModel, TKey extends string | number = string | number> =
  (() => IsAbstractControlModel<TModel> extends true
    ? CompatFieldState<TModel, TKey>
    : FieldState<TModel, TKey>) &
  (IsAbstractControlModel<TModel> extends true ? object : {}) &
  ([TModel] extends [Array<infer U>] ? ReadonlyArrayLike<MaybeFieldTreeHybrid<U, number>> : {}) &
  (TModel extends Record<string, any> ? SubfieldsHybrid<TModel> : {});

function testGenericUnion3<T extends { a: number; b: string } | { a: number; c: boolean }>(
  field: FieldTreeHybrid<T>
) {
  field.a;
}

declare const rt3: FieldTreeHybrid<RecursiveType>;
declare const y3: FieldTreeHybrid<{ needLastName: boolean }>;

y3.needLastName().value.set(true);

declare const ach: FieldTreeHybrid<AbstractControl<number>>;
// This should give an error, because it should not pick up props from abstract control
// @ts-expect-error
ach.value
// @ts-expect-error
ach.ralue


const fff: FieldTreeHybrid<3> = {} as  FieldTreeHybrid<any>
