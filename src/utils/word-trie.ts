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
   * Add a word to the trie.
   * @param word - The word to add. Every prefix of it then {@link WordTrie.exists}.
   * @example
   * trie.insert('cart');
   * trie.isWord('cart'); // => true
   * trie.isWord('car'); // => false, only a prefix
   * trie.exists('car'); // => true
   */
  insert(word: string): void {
    const node = this.addPath(word);

    // The flag and the count change together, and only ever from "not a
    // word" to "word", so numWords always equals the number of flagged nodes.
    if (!node.isWord) {
      node.isWord = true;
      this.count++;
    }
  }

  /**
   * Add a prefix to the trie without making it a word. A string that is
   * already a word stays a word.
   * @param prefix - The prefix to add. It and every prefix of it then {@link WordTrie.exists}.
   * @example
   * trie.insertPrefix('un');
   * trie.exists('un'); // => true
   * trie.isWord('un'); // => false
   */
  insertPrefix(prefix: string): void {
    this.addPath(prefix);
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

  // Walk down the trie letter by letter, adding any missing nodes, and return
  // the node for the last letter
  private addPath(text: string): TrieNode {
    let node = this.root;
    for (const letter of text) {
      if (!node.children[letter]) {
        node.children[letter] = new TrieNode();
      }

      node = node.children[letter];
    }

    return node;
  }
}
