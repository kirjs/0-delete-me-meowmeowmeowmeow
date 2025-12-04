interface FieldState<TValue, TKey = any> {
  readonly value: Signal<TValue>;
}

export type ReadonlyArrayLike<T> = Pick<
  ReadonlyArray<T>,
  number | 'length' | typeof Symbol.iterator
>;

interface CompatFieldState<TValue, TKey = any> {
  readonly value: Signal<TValue>;
}

interface AbstractControl<T = any> {
  value: T;
}

interface Signal<T> {
  (): T;
  set(t: T): void;
}

type MaybeFieldTree<TModel, TKey extends string | number = string | number> =
  | (TModel & undefined)
  | FieldTree<Exclude<TModel, undefined>, TKey>;

type MaybeFieldTreeDistributed<
  TModel,
  TKey extends string | number = string | number
> =
  | (TModel & undefined)
  | FieldTreeDistributed<Exclude<TModel, undefined>, TKey>;

type MaybeFieldTreeHybrid<TModel, TKey extends string | number = string | number> =
  | (TModel & undefined)
  | FieldTreeHybrid<Exclude<TModel, undefined>, TKey>;

type Subfields<TModel> = {
  readonly [K in keyof TModel as TModel[K] extends Function ? never : K]: MaybeFieldTree<
    TModel[K],
    string
  >;
} & {
  [Symbol.iterator](): Iterator<[string, MaybeFieldTree<TModel[keyof TModel], string>]>;
};

type SubfieldsDistributed<TModel> = {
  readonly [K in keyof TModel as TModel[K] extends Function ? never : K]: MaybeFieldTreeDistributed<
    TModel[K],
    string
  >;
} & {
  [Symbol.iterator](): Iterator<[string, MaybeFieldTreeDistributed<TModel[keyof TModel], string>]>;
};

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

type RecursiveType = (number | RecursiveType)[];

type IsConcreteAbstractControl<T> = [AbstractControl<any>] extends [T]
  ? [T] extends [AbstractControl<any>]
    ? true
    : false
  : false;

export type FieldTree<TModel, TKey extends string | number = string | number> =
  (() => [TModel] extends [AbstractControl]
    ? CompatFieldState<TModel, TKey>
    : FieldState<TModel, TKey>) &
    ([TModel] extends [AbstractControl]
      ? object
      : [TModel] extends [Array<infer U>]
        ? ReadonlyArrayLike<MaybeFieldTree<U, number>>
        : TModel extends Record<string, any>
          ? Subfields<TModel>
          : object);

type FieldTreeDistributed<TModel, TKey extends string | number = string | number> =
  (() => TModel extends AbstractControl
    ? CompatFieldState<TModel, TKey>
    : FieldState<TModel, TKey>) &
    (TModel extends AbstractControl
      ? object
      : TModel extends Array<infer U>
        ? ReadonlyArrayLike<MaybeFieldTreeDistributed<U, number>>
        : TModel extends Record<string, any>
          ? SubfieldsDistributed<TModel>
          : object);

export type FieldTreeHybrid<TModel, TKey extends string | number = string | number> =
  (() => [TModel] extends [AbstractControl]
    ? CompatFieldState<TModel, TKey>
    : FieldState<TModel, TKey>) &
  ([TModel] extends [AbstractControl] ? object : {}) &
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

declare const controlHybrid: FieldTreeHybrid<AbstractControl<number>>;

controlHybrid().value.set({ value: 0 });
