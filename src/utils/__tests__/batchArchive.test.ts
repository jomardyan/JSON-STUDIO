import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { addBatchOutputs } from '../batchArchive';
import { convertFormat, detectFormatFromFilename } from '../../adapters/formatRegistry';
import { detectFormat } from '../jsonUtils';
import { SAMPLE_DATASETS } from '../samples';

describe('Studio files and samples', () => {
  it('keeps duplicates and empty outputs when downloading a mixed-format batch', async () => {
    const archive = new JSZip();
    addBatchOutputs(archive, [
      { status: 'converted', convertedFilename: 'items.json', convertedContent: 'first' },
      { status: 'converted', convertedFilename: 'ITEMS.json', convertedContent: 'second' },
      { status: 'converted', convertedFilename: 'items.json', convertedContent: '' },
      { status: 'error', convertedFilename: 'stale.json', convertedContent: 'ignore' },
    ]);
    const result = await JSZip.loadAsync(await archive.generateAsync({ type: 'uint8array' }));
    expect(Object.keys(result.files)).toEqual(['items.json', 'ITEMS (2).json', 'items (3).json']);
    expect(await result.file('items.json')?.async('string')).toBe('first');
    expect(await result.file('ITEMS (2).json')?.async('string')).toBe('second');
    expect(await result.file('items (3).json')?.async('string')).toBe('');
  });

  it('uses content detection when an upload has a generic .txt suffix', () => {
    expect(detectFormatFromFilename('items.TXT')).toBeNull();
    expect(detectFormat('{"a":1}')).toBe('json');
    expect(detectFormat('a=1&b=2')).toBe('urlencoded');
  });

  it.each(SAMPLE_DATASETS.filter(({format}) => format !== 'text'))(
    'loads $name with its declared format',
    ({id, content, format}) => {
      const result = convertFormat(content, format, 'json');
      expect(result.valid).toBe(id !== 'dirty-json');
      if (result.valid) expect(() => JSON.parse(result.outputText)).not.toThrow();
    },
  );
});
