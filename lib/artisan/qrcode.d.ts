type QRCode = { addData(data: string): void; make(): void; createSvgTag(cellSize: number, margin: number): string };
declare function qrcode(typeNumber: number, correction: 'L' | 'M' | 'Q' | 'H'): QRCode;
export default qrcode;
