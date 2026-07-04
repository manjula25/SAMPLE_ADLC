export function createPostStore() {
  const posts = [];
  return {
    add(post) {
      posts.push(post);
    },
    all() {
      return [...posts];
    },
  };
}

export function createPost(input, deps = {}) {
  const { title, body } = input;

  if (!title) {
    throw new Error('title is required');
  }
  if (!body) {
    throw new Error('body is required');
  }

  const idGenerator = deps.idGenerator ?? defaultIdGenerator;
  const now = deps.now ?? Date.now;

  return {
    id: idGenerator(),
    title,
    body,
    createdAt: now(),
  };
}

let counter = 1;
function defaultIdGenerator() {
  return String(counter++);
}
