var API = 'http://localhost/wordpress/wp-json/wp/v2/posts';
const TOKEN = "PASTE_MY_TOKEN_HERE";

var postsEl = document.getElementById('posts');
var loadingEl = document.getElementById('loading');
var errorEl = document.getElementById('error');
var form = document.getElementById('postForm');
var postIdEl = document.getElementById('postId');
var titleEl = document.getElementById('title');
var contentEl = document.getElementById('content');
var statusEl = document.getElementById('status');
var formTitleEl = document.getElementById('formTitle');
var submitBtn = document.getElementById('submitBtn');
var cancelBtn = document.getElementById('cancelBtn');

function showLoading(on) {
  loadingEl.hidden = !on;
}

function showError(msg) {
  if (msg) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
  } else {
    errorEl.textContent = '';
    errorEl.hidden = true;
  }
}

function setStatus(msg) {
  statusEl.textContent = msg || '';
}

function clean(html) {
  var div = document.createElement('div');
  div.innerHTML = html || '';
  return div.textContent || '';
}

function setEdit(post) {
  if (!post) {
    postIdEl.value = '';
    formTitleEl.textContent = 'Create Post';
    submitBtn.textContent = 'Publish';
    cancelBtn.hidden = true;
    form.reset();
    return;
  }

  postIdEl.value = post.id;
  titleEl.value = clean(post.title && post.title.rendered);
  contentEl.value = post.content && post.content.rendered ? post.content.rendered : '';
  formTitleEl.textContent = 'Edit Post';
  submitBtn.textContent = 'Update';
  cancelBtn.hidden = false;
}

function renderPosts(list) {
  postsEl.innerHTML = '';
  if (!list || list.length === 0) {
    postsEl.innerHTML = '<div class="post">No posts yet.</div>';
    return;
  }

  list.forEach(function (post) {
    var card = document.createElement('div');
    card.className = 'post';

    var title = document.createElement('h3');
    title.textContent = clean(post.title && post.title.rendered) || 'Untitled';

    var body = document.createElement('div');
    body.innerHTML = post.content && post.content.rendered ? post.content.rendered : '';

    var actions = document.createElement('div');
    actions.className = 'actions';

    var editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.onclick = function () {
      setEdit(post);
      window.scrollTo(0, 0);
    };

    var delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.className = 'danger';
    delBtn.onclick = function () {
      removePost(post.id);
    };

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    card.appendChild(title);
    card.appendChild(body);
    card.appendChild(actions);
    postsEl.appendChild(card);
  });
}

function loadPosts() {
  showLoading(true);
  showError('');

  fetch(API)
    .then(function (res) {
      if (!res.ok) throw new Error('Failed to load posts');
      return res.json();
    })
    .then(renderPosts)
    .catch(function (err) {
      showError(err.message);
    })
    .finally(function () {
      showLoading(false);
    });
}

function savePost(data, id) {
  var url = id ? API + '/' + id : API;
  return fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + TOKEN
    },
    body: JSON.stringify(data),
  }).then(function (res) {
    if (!res.ok) throw new Error('Save failed');
    return res.json();
  });
}

function removePost(id) {
  if (!confirm('Delete this post?')) return;

  fetch(API + '/' + id + '?force=true', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + TOKEN
    }
  })
    .then(function (res) {
      if (!res.ok) throw new Error('Delete failed');
      return res.json();
    })
    .then(function () {
      setStatus('Post deleted.');
      loadPosts();
    })
    .catch(function (err) {
      setStatus(err.message);
    });
}

form.addEventListener('submit', function (e) {
  e.preventDefault();
  setStatus('');

  var title = titleEl.value.trim();
  var content = contentEl.value.trim();
  if (!title || !content) {
    setStatus('Title and content are required.');
    return;
  }

  var data = { title: title, content: content, status: 'publish' };
  savePost(data, postIdEl.value)
    .then(function () {
      setStatus(postIdEl.value ? 'Post updated.' : 'Post published.');
      setEdit(null);
      loadPosts();
    })
    .catch(function (err) {
      setStatus(err.message);
    });
});

cancelBtn.addEventListener('click', function () {
  setEdit(null);
  setStatus('Edit cancelled.');
});

loadPosts();
