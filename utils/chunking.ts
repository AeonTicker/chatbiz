// src/utils/chunking.ts

/**
 * Checks if a text needs chunking based on a character threshold.
 * (This is a simplified approach; ideally, you’d use a tokenizer to count tokens.)
 */
export const shouldChunk = (text: string, charThreshold: number = 3000): boolean => {
    return text.length > charThreshold;
  };
  
  /**
   * Splits text into chunks of at most `maxChars` characters.
   * This example uses newline breaks as natural split points.
   * Can also be modified to be paragraphs, sections and page boundaries
   */
  export const chunkText = (text: string, maxChars: number = 1000): string[] => {
    const paragraphs = text.split(/\n+/).filter(Boolean);
    const chunks: string[] = [];
    let currentChunk = "";
    
    paragraphs.forEach(para => {
      // If adding this paragraph exceeds maxChars, push current chunk and start a new one.
      if ((currentChunk + "\n" + para).length > maxChars) {
        if (currentChunk) {
          chunks.push(currentChunk.trim());
        }
        currentChunk = para;
      } else {
        currentChunk += "\n" + para;
      }
    });
    
    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }
    
    return chunks;
  };
  