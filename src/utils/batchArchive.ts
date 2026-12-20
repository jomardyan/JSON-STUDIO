import type JSZip from 'jszip';

interface BatchOutput {
  status: string;
  convertedFilename?: string;
  convertedContent?: string;
}

// Distinct inputs can have the same basename or differ only by case. JSZip
// replaces a previous entry when given a duplicate filename.
export function addBatchOutputs(zip: JSZip, files: BatchOutput[]) {
  const names = new Set<string>();
  for (const { status, convertedFilename, convertedContent } of files) {
    if (status !== 'converted' || !convertedFilename || convertedContent === undefined) continue;
    const dot = convertedFilename.lastIndexOf('.');
    const stem = dot > 0 ? convertedFilename.slice(0, dot) : convertedFilename;
    const extension = dot > 0 ? convertedFilename.slice(dot) : '';
    let name = convertedFilename;
    for (let suffix = 2; names.has(name.toLowerCase()); suffix++) {
      name = `${stem} (${suffix})${extension}`;
    }
    names.add(name.toLowerCase());
    zip.file(name, convertedContent);
  }
}
