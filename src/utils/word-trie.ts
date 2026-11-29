class TrieNode {
  children: Record<string, TrieNode> = {};

  isWord: boolean = false;
}

export class WordTrie {
  get numWords() {
    return this.count;
  }

  private count = 0;

  private root: TrieNode = new TrieNode();

  exists(prefix: string): boolean {
    let node = this.root;
    for (const letter of prefix) {
      if (!node.children[letter]) {
        return false;
      }

      node = node.children[letter];
    }

    return true;
  }

  /**
   * Add a string to the trie.
   * @param word - The string to add. Every prefix of it then {@link WordTrie.exists}.
   * @param isWord - `true` (the default) records it as a whole word. `false` adds it as a prefix only. A string that is already a word stays a word.
   * @example
   * trie.insert('cart');
   * trie.isWord('cart'); // => true
   * trie.isWord('car'); // => false, only a prefix
   * trie.exists('car'); // => true
   */
  insert(word: string, isWord = true): void {
    let node = this.root;
    for (const letter of word) {
      if (!node.children[letter]) {
        node.children[letter] = new TrieNode();
      }

      node = node.children[letter];
    }

    // The flag and the count change together, and only ever from "not a
    // word" to "word", so numWords always equals the number of flagged nodes.
    if (isWord && !node.isWord) {
      node.isWord = true;
      this.count++;
    }
  }

  isWord(word: string): boolean {
    let node = this.root;
    for (const letter of word) {
      if (!node.children[letter]) {
        return false;
      }

      node = node.children[letter];
    }

    return node.isWord;
  }
}
