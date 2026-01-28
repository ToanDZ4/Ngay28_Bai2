const API_URL = "http://localhost:3000";

// --- QUẢN LÝ BÀI VIẾT (POSTS) ---

async function LoadData() {
  try {
    const res = await fetch(`${API_URL}/posts`);
    const posts = await res.json();
    const container = document.getElementById("post-list");
    container.innerHTML = "";

    for (const post of posts) {
      const div = document.createElement("div");
      div.className = `post-item ${post.isDeleted ? "soft-deleted" : ""}`;

      div.innerHTML = `
                <h3>${post.title} (Views: ${post.views})</h3>
                <p>ID: ${post.id}</p>
                <div style="margin-bottom: 10px;">
                    <button class="edit-btn" onclick="EditPost('${post.id}')" ${post.isDeleted ? "disabled" : ""}>Sửa</button>
                    <button class="delete-btn" onclick="SoftDeletePost('${post.id}')" ${post.isDeleted ? "disabled" : ""}>Xóa</button>
                </div>
                <div class="comment-section">
                    <strong>Bình luận:</strong>
                    <div id="comments-${post.id}"></div>
                    <div style="margin-top: 8px; display: flex; gap: 5px;">
                        <input type="text" id="comment-input-${post.id}" placeholder="Viết bình luận..." ${post.isDeleted ? "disabled" : ""}>
                        <button onclick="AddComment('${post.id}')" ${post.isDeleted ? "disabled" : ""}>Gửi</button>
                    </div>
                </div>
            `;
      container.appendChild(div);

      await LoadComments(post.id);
    }
  } catch (error) {
    console.error("Lỗi tải dữ liệu:", error);
  }
}

async function GenerateId(resource) {
  const res = await fetch(`${API_URL}/${resource}`);
  const data = await res.json();
  const ids = data.map((item) => parseInt(item.id));
  const maxId = ids.length > 0 ? Math.max(...ids) : 0;
  return (maxId + 1).toString();
}

async function SavePost() {
  const id = document.getElementById("id_txt").value;
  const title = document.getElementById("title_txt").value;
  const views = document.getElementById("view_txt").value;

  if (!title) return alert("Vui lòng nhập tiêu đề!");

  if (id) {
    await fetch(`${API_URL}/posts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, views }),
    });
  } else {
    const newId = await GenerateId("posts");
    await fetch(`${API_URL}/posts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: newId, title, views, isDeleted: false }),
    });
  }

  document.getElementById("id_txt").value = "";
  document.getElementById("title_txt").value = "";
  document.getElementById("view_txt").value = "";
  LoadData();
}

async function EditPost(id) {
  const res = await fetch(`${API_URL}/posts/${id}`);
  const post = await res.json();
  document.getElementById("id_txt").value = post.id;
  document.getElementById("title_txt").value = post.title;
  document.getElementById("view_txt").value = post.views;
}

async function SoftDeletePost(id) {
  if (!confirm("Bạn có chắc muốn xóa bài này?")) return;
  await fetch(`${API_URL}/posts/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isDeleted: true }),
  });
  LoadData();
}

async function LoadComments(postId) {
  const res = await fetch(`${API_URL}/comments?postId=${postId}`);
  const comments = await res.json();
  const list = document.getElementById(`comments-${postId}`);

  list.innerHTML = comments
    .map(
      (c) => `
        <div class="comment-item">
            <span>${c.text}</span>
            <div style="display:flex; gap: 5px;">
                <button class="edit-btn" style="padding: 2px 8px; font-size: 12px;" onclick="EditComment('${c.id}', '${postId}')">Sửa</button>
                <button class="delete-btn" style="padding: 2px 8px; font-size: 12px;" onclick="DeleteComment('${c.id}', '${postId}')">X</button>
            </div>
        </div>
    `,
    )
    .join("");
}

async function AddComment(postId) {
  const input = document.getElementById(`comment-input-${postId}`);
  const text = input.value;
  if (!text) return;

  const newId = await GenerateId("comments");
  await fetch(`${API_URL}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: newId, postId, text }),
  });

  input.value = "";
  LoadComments(postId);
}

async function EditComment(id, postId) {
  const res = await fetch(`${API_URL}/comments/${id}`);
  const comment = await res.json();

  const newText = prompt("Sửa nội dung bình luận:", comment.text);

  if (newText === null || newText.trim() === "") return;

  await fetch(`${API_URL}/comments/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: newText }),
  });

  LoadComments(postId);
}

async function DeleteComment(id, postId) {
  if (!confirm("Xóa bình luận này?")) return;
  await fetch(`${API_URL}/comments/${id}`, { method: "DELETE" });
  LoadComments(postId);
}

LoadData();
