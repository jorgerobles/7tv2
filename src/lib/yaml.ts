import Yaml from 'js-yaml';

function cleanDeep(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}

export const loadYamlFile = (file: File, asSingleFile = false) => {
  return () => {
    return new Promise<unknown | unknown[]>((accept, reject) => {
      const reader = new FileReader();
      reader.onload = (data) => {
        try {
          if (asSingleFile) {
            accept(Yaml.safeLoad(reader.result as string) as unknown);
          } else {
            const objs: unknown[] = [];
            Yaml.safeLoadAll(reader.result as string, (obj: unknown) => { objs.push(obj); });
            accept(objs);
          }
        } catch (e) {
          console.error(e);
          reject(e);
        }
      };
      reader.readAsText(file);
    });
  };
};

export const saveYamlFile = (
  docs: unknown,
  asSingleFile = false,
  options: { skipInvalid?: boolean } = { skipInvalid: true },
) => {
  if (asSingleFile && Array.isArray(docs)) {
    return docs.map((doc) => {
      try {
        return Yaml.safeDump(
          cleanDeep(doc as Record<string, unknown>),
          options,
        );
      } catch (e) {
        console.error(doc);
      }
      return null;
    }).join('\n---\n');
  }
  return Yaml.safeDump(docs, options);
};
