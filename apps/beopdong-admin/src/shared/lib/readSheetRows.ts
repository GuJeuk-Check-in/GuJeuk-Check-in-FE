const SHEET_PATH = 'xl/worksheets/sheet1.xml';
const SHARED_STRINGS_PATH = 'xl/sharedStrings.xml';

const DEFLATE_METHOD = 8;

const END_OF_DIRECTORY = {
  signature: 0x06054b50,
  size: 22,
  entryCount: 10,
  firstEntryOffset: 16,
} as const;

const DIRECTORY_ENTRY = {
  size: 46,
  method: 10,
  dataSize: 20,
  nameLength: 28,
  extraLength: 30,
  commentLength: 32,
  headerOffset: 42,
} as const;

const FILE_HEADER = {
  size: 30,
  nameLength: 26,
  extraLength: 28,
} as const;

export interface SheetRow {
  readonly row: number;
  readonly values: readonly string[];
}

interface ZipEntry {
  readonly name: string;
  readonly method: number;
  readonly size: number;
  readonly headerOffset: number;
}

const decodeText = (data: ArrayBuffer) => new TextDecoder().decode(data);

const inflateText = (data: ArrayBuffer) =>
  new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();

const readUint16 = (view: DataView, offset: number) => view.getUint16(offset, true);

const readUint32 = (view: DataView, offset: number) => view.getUint32(offset, true);

const findEndOfDirectory = (view: DataView) => {
  let offset = view.byteLength - END_OF_DIRECTORY.size;

  while (readUint32(view, offset) !== END_OF_DIRECTORY.signature) offset -= 1;

  return offset;
};

const readZipEntries = (buffer: ArrayBuffer) => {
  const view = new DataView(buffer);
  const end = findEndOfDirectory(view);
  const entryCount = readUint16(view, end + END_OF_DIRECTORY.entryCount);
  const entries: ZipEntry[] = [];

  let offset = readUint32(view, end + END_OF_DIRECTORY.firstEntryOffset);

  for (let index = 0; index < entryCount; index += 1) {
    const nameStart = offset + DIRECTORY_ENTRY.size;
    const nameEnd = nameStart + readUint16(view, offset + DIRECTORY_ENTRY.nameLength);
    const extraLength = readUint16(view, offset + DIRECTORY_ENTRY.extraLength);
    const commentLength = readUint16(view, offset + DIRECTORY_ENTRY.commentLength);

    entries.push({
      name: decodeText(buffer.slice(nameStart, nameEnd)),
      method: readUint16(view, offset + DIRECTORY_ENTRY.method),
      size: readUint32(view, offset + DIRECTORY_ENTRY.dataSize),
      headerOffset: readUint32(view, offset + DIRECTORY_ENTRY.headerOffset),
    });

    offset = nameEnd + extraLength + commentLength;
  }

  return entries;
};

const readEntryText = async (buffer: ArrayBuffer, entry?: ZipEntry) => {
  if (!entry) return '';

  const view = new DataView(buffer);
  const nameLength = readUint16(view, entry.headerOffset + FILE_HEADER.nameLength);
  const extraLength = readUint16(view, entry.headerOffset + FILE_HEADER.extraLength);

  const start = entry.headerOffset + FILE_HEADER.size + nameLength + extraLength;
  const data = buffer.slice(start, start + entry.size);

  if (entry.method !== DEFLATE_METHOD) return decodeText(data);

  return inflateText(data);
};

const findElements = (parent: Document | Element, tagName: string) =>
  Array.from(parent.getElementsByTagName(tagName));

const parseElements = (xml: string, tagName: string) =>
  findElements(new DOMParser().parseFromString(xml, 'application/xml'), tagName);

const readCellValue = (cell: Element, sharedStrings: readonly string[]) => {
  const type = cell.getAttribute('t');

  if (type === 'inlineStr') return cell.textContent ?? '';

  const value = findElements(cell, 'v')[0]?.textContent ?? '';

  if (type !== 's') return value;

  return sharedStrings[Number(value)] ?? '';
};

const toSheetRow = (row: Element, sharedStrings: readonly string[]): SheetRow => ({
  row: Number(row.getAttribute('r')),
  values: findElements(row, 'c')
    .map((cell) => readCellValue(cell, sharedStrings))
    .filter(Boolean),
});

export const readSheetRows = async (blob: Blob) => {
  const buffer = await blob.arrayBuffer();
  const entries = readZipEntries(buffer);
  const readText = (path: string) => readEntryText(buffer, entries.find(({ name }) => name === path));

  const stringsXml = await readText(SHARED_STRINGS_PATH);
  const sheetXml = await readText(SHEET_PATH);

  const sharedStrings = parseElements(stringsXml, 'si').map((item) => item.textContent ?? '');

  return parseElements(sheetXml, 'row').map((row) => toSheetRow(row, sharedStrings));
};
