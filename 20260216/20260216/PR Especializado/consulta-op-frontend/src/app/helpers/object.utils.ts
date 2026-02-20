type OptimizedObjectType = { [key: string]: any };

export function getOptimizedObject<T extends OptimizedObjectType>(
  object: T
): T {
  Object.keys(object).forEach((key) => {
    if (
      object[key] == undefined ||
      object[key] == null ||
      object[key] == '' ||
      object[key] == '0' ||
      object[key] == 0
    ) {
      delete object[key];
    }
  });
  return object;
}
