import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPost, createPostStore } from './createPost.js';

test('valid input returns a Post with id, title, body, createdAt set correctly', () => {
  const post = createPost({ title: 'Hello', body: 'World' });

  assert.equal(post.title, 'Hello');
  assert.equal(post.body, 'World');
  assert.equal(typeof post.id, 'string');
  assert.ok(post.id.length > 0);
  assert.equal(typeof post.createdAt, 'number');
});

test('empty title throws "title is required"', () => {
  assert.throws(
    () => createPost({ title: '', body: 'World' }),
    { message: 'title is required' }
  );
});

test('empty body throws "body is required"', () => {
  assert.throws(
    () => createPost({ title: 'Hello', body: '' }),
    { message: 'body is required' }
  );
});

test('a created Post can be composed into a store by the caller', () => {
  const store = createPostStore();

  const post = createPost({ title: 'Hello', body: 'World' });
  store.add(post);

  assert.deepEqual(store.all(), [post]);
});

test('injected idGenerator/now are used instead of defaults when supplied', () => {
  const post = createPost(
    { title: 'Hello', body: 'World' },
    { idGenerator: () => 'fixed-id', now: () => 12345 }
  );

  assert.equal(post.id, 'fixed-id');
  assert.equal(post.createdAt, 12345);
});
