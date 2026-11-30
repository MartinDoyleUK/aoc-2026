import { describe, expect, it } from 'vitest';

import { WordTrie } from './word-trie.ts';

describe('WordTrie', () => {
  describe('constructor', () => {
    it('should create an empty trie', () => {
      const trie = new WordTrie();
      expect(trie.numWords).toBe(0);
    });
  });

  describe('insertPrefix', () => {
    it('should insert a prefix without marking as word', () => {
      const trie = new WordTrie();
      trie.insertPrefix('hello');

      expect(trie.exists('hello')).toBe(true);
      expect(trie.isWord('hello')).toBe(false);
      expect(trie.numWords).toBe(0);
    });
  });

  describe('insert', () => {
    it('should insert a word and mark it as a word', () => {
      const trie = new WordTrie();
      trie.insert('hello');

      expect(trie.exists('hello')).toBe(true);
      expect(trie.isWord('hello')).toBe(true);
      expect(trie.numWords).toBe(1);
    });

    it('should insert multiple words', () => {
      const trie = new WordTrie();
      trie.insert('cat');
      trie.insert('car');
      trie.insert('card');

      expect(trie.isWord('cat')).toBe(true);
      expect(trie.isWord('car')).toBe(true);
      expect(trie.isWord('card')).toBe(true);
      expect(trie.numWords).toBe(3);
    });

    it('should handle words that share prefixes', () => {
      const trie = new WordTrie();
      trie.insert('test');
      trie.insert('testing');

      expect(trie.isWord('test')).toBe(true);
      expect(trie.isWord('testing')).toBe(true);
      expect(trie.exists('tes')).toBe(true);
      expect(trie.isWord('tes')).toBe(false);
      expect(trie.numWords).toBe(2);
    });

    it('should handle single character words', () => {
      const trie = new WordTrie();
      trie.insert('a');
      trie.insert('I');

      expect(trie.isWord('a')).toBe(true);
      expect(trie.isWord('I')).toBe(true);
      expect(trie.numWords).toBe(2);
    });

    it('should handle empty string', () => {
      const trie = new WordTrie();
      trie.insert('');

      expect(trie.isWord('')).toBe(true);
      expect(trie.numWords).toBe(1);
    });
  });

  describe('exists', () => {
    it('should return true for existing prefix', () => {
      const trie = new WordTrie();
      trie.insert('hello');

      expect(trie.exists('h')).toBe(true);
      expect(trie.exists('he')).toBe(true);
      expect(trie.exists('hel')).toBe(true);
      expect(trie.exists('hell')).toBe(true);
      expect(trie.exists('hello')).toBe(true);
    });

    it('should return false for non-existing prefix', () => {
      const trie = new WordTrie();
      trie.insert('hello');

      expect(trie.exists('world')).toBe(false);
      expect(trie.exists('hi')).toBe(false);
      expect(trie.exists('helloworld')).toBe(false);
    });

    it('should return true for prefix that is not a word', () => {
      const trie = new WordTrie();
      trie.insert('hello');

      expect(trie.exists('hel')).toBe(true);
      expect(trie.isWord('hel')).toBe(false);
    });

    it('should return false for empty trie', () => {
      const trie = new WordTrie();
      expect(trie.exists('anything')).toBe(false);
    });
  });

  describe('isWord', () => {
    it('should return true for inserted words', () => {
      const trie = new WordTrie();
      trie.insert('cat');
      trie.insert('dog');

      expect(trie.isWord('cat')).toBe(true);
      expect(trie.isWord('dog')).toBe(true);
    });

    it('should return false for prefixes that are not words', () => {
      const trie = new WordTrie();
      trie.insert('testing');

      expect(trie.isWord('test')).toBe(false);
      expect(trie.isWord('tes')).toBe(false);
      expect(trie.isWord('t')).toBe(false);
    });

    it('should return false for non-existing strings', () => {
      const trie = new WordTrie();
      trie.insert('hello');

      expect(trie.isWord('world')).toBe(false);
      expect(trie.isWord('helloworld')).toBe(false);
    });

    it('should distinguish between prefix and word', () => {
      const trie = new WordTrie();
      trie.insertPrefix('test');
      trie.insert('testing');

      expect(trie.exists('test')).toBe(true);
      expect(trie.isWord('test')).toBe(false);
      expect(trie.isWord('testing')).toBe(true);
    });
  });

  describe('numWords', () => {
    it('should count only words, not prefixes', () => {
      const trie = new WordTrie();
      trie.insertPrefix('hel');
      trie.insert('hello');
      trie.insert('help');

      expect(trie.numWords).toBe(2);
    });

    it('should not increment count for prefixes', () => {
      const trie = new WordTrie();
      trie.insertPrefix('a');
      trie.insertPrefix('ab');
      trie.insertPrefix('abc');

      expect(trie.numWords).toBe(0);
    });

    it('should keep a word as a word when it is inserted again as a prefix', () => {
      const trie = new WordTrie();
      trie.insert('test');
      trie.insertPrefix('test');

      expect(trie.isWord('test')).toBe(true);
      expect(trie.numWords).toBe(1);
    });

    it('should handle updating existing word', () => {
      const trie = new WordTrie();
      trie.insert('test');
      trie.insert('test'); // Insert again

      // Should only count once, even if inserted multiple times
      expect(trie.numWords).toBe(1);
    });
  });

  describe('integration tests', () => {
    it('should handle a dictionary of words', () => {
      const trie = new WordTrie();
      const words = ['apple', 'app', 'apply', 'application', 'banana', 'band'];

      for (const word of words) {
        trie.insert(word);
      }

      expect(trie.numWords).toBe(words.length);

      // All words should exist and be marked as words
      for (const word of words) {
        expect(trie.exists(word)).toBe(true);
        expect(trie.isWord(word)).toBe(true);
      }

      // Common prefixes should exist but not be words
      expect(trie.exists('app')).toBe(true);
      expect(trie.exists('appl')).toBe(true);
      expect(trie.exists('ban')).toBe(true);
    });

    it('should handle mixed insert operations', () => {
      const trie = new WordTrie();

      // Insert prefixes first
      trie.insertPrefix('uni');
      trie.insertPrefix('univ');
      trie.insertPrefix('unive');

      // Then insert complete word
      trie.insert('university');

      expect(trie.exists('uni')).toBe(true);
      expect(trie.isWord('uni')).toBe(false);
      expect(trie.isWord('university')).toBe(true);
      expect(trie.numWords).toBe(1);
    });
  });
});
