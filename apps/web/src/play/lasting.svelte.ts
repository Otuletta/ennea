export function lasting<Value>(create: () => Value): Value {
  let value!: Value;
  $effect.root(() => {
    value = create();
  });
  return value;
}
