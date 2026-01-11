
import { Box } from "@mui/material";
import { createPost } from "../../api/postsApis";
import { useState } from "react";

const CreatePost = () => {
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const newPost = {
        author,
        content,
        createdAt: new Date().toISOString(),
      };
      await createPost(newPost);

      setAuthor("");
      setContent("");
      alert("Post created successfully ✅");
    } catch (err) {
      setError("Something went wrong while creating the post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box style={{ maxWidth: "600px", margin: "40px auto" }}>
      <h2>Create New Post</h2>

      <form onSubmit={handleSubmit}>
        <Box style={{ marginBottom: "16px" }}>
          <label>Author</label> <br />
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
            style={{ width: "100%", padding: "8px" }}
          />
        </Box>

        <Box style={{ marginBottom: "16px" }}>
          <label>Content</label> <br />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={5}
            style={{ width: "100%", padding: "8px" }}
          />
        </Box>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{ padding: "10px 20px" }}
        >
          {loading ? "Creating..." : "Create Post"}
        </button>
      </form>
    </Box>
  );
};

export default CreatePost;
