import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
} from '@nestjs/common';

@Injectable()
export class TransformNestedKeysPipe
  implements PipeTransform
{
  transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type === 'query') {
      return this.transformNestedKeys(value);
    }
    return value;
  }

  private transformNestedKeys(
    obj: any,
    parentKey: string = '',
  ) {
    if (typeof obj !== 'object' || obj === null) {
      // Do not convert to number if the key is 'search' or contains 'search'
      if (
        typeof obj === 'string' &&
        !isNaN(Number(obj)) &&
        obj.trim() !== '' &&
        parentKey &&
        !parentKey.toLowerCase().includes('search')
      ) {
        return Number(obj);
      }
      return obj;
    }

    const result = {};

    for (const key in obj) {
      const match = key.match(/^(.+?)\[(\d+|\w+)\]$/);
      if (match) {
        const parent = match[1];
        const childKey = match[2];
        const isArrayIndex = !isNaN(Number(childKey));

        if (!result[parent]) {
          result[parent] = isArrayIndex ? [] : {};
        }

        // Pass the full key for nested checks
        let value = this.transformNestedKeys(
          obj[key],
          parent,
        );

        if (isArrayIndex) {
          result[parent][Number(childKey)] = value;
        } else {
          result[parent][childKey] = value;
        }
      } else {
        // For non-nested keys, also check if value needs conversion
        result[key] = this.transformNestedKeys(
          obj[key],
          key,
        );
      }
    }

    return result;
  }
}
