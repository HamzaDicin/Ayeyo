/** The bytes of a file. Blob.arrayBuffer is missing on older phones; Response has always had it. */
export const bytesOf = async (b: Blob): Promise<Uint8Array> => new Uint8Array(await new Response(b).arrayBuffer());
