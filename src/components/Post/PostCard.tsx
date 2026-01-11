import { Avatar, Box, Button, Card, Dialog, IconButton, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from '@mui/icons-material/Download';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ReviewsIcon from '@mui/icons-material/Reviews';
import { supabase } from "../../supabase";

interface CommentType {
  id: string;
  post_id: string;
  user_id: string;
  text: string;
  created_at: string;
  user?: {
    id: string;
    first_name: string;
    last_name: string;
    avatar_url?: string;
  };
}

const PostCard = ({ loggedInUser, post, onCommentAdded }: any) => {
  const USER_ID = loggedInUser?.id;

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [commentCount, setCommentCount] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [openImage, setOpenImage] = useState<string | null>(null);

  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState<CommentType[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [error, setError] = useState<string | null>(null);


  const likePost = async (postId, userId) => {

    // Check if user already liked
    const { data: existing } = await supabase
      .from("post_likes")
      .select("id")
      .eq("post_id", postId)
      .eq("user_id", userId)
      .maybeSingle();

    // If exists → unlike
    if (existing) {
      await supabase
        .from("post_likes")
        .delete()
        .eq("id", existing.id);
    }
    // If not exists → like
    else {
      await supabase.from("post_likes").insert([
        {
          post_id: postId,
          user_id: userId,
        },
      ]);
    }

    // Get updated like list
    const { data: updated } = await supabase
      .from("post_likes")
      .select("user_id")
      .eq("post_id", postId);

    return (updated ?? []).map(like => like.user_id);
  }

  const handleLike = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return alert("Login to like!");

    try {
      const updatedLikes = await likePost(post.id, data.user.id);
      setLiked(updatedLikes.includes(data.user.id));
      setLikeCount(updatedLikes.length);
    } catch (err) {
      console.error("Like failed", err);
    }
  };

  useEffect(() => {
    const loadComments = async () => {
      setLoadingComments(true);
      setError(null);

      try {
        const { data, error } = await supabase
          .from("comments")
          .select("*, user:profiles(id, first_name, last_name, avatar)")
          .eq("post_id", post.id)
          .order("created_at", { ascending: true }); // oldest first

        if (error) throw error;
        setComments(data ?? []);
      } catch (err: any) {
        console.error("Failed to load comments:", err);
        setError(err.message || "Failed to load comments");
      } finally {
        setLoadingComments(false);
      }
    };

    loadComments();
  }, [post.id]);

  useEffect(() => {
    const loadLikes = async () => {
      if (!post?.id) return;

      const { data, error } = await supabase
        .from("post_likes")
        .select("user_id", { count: "exact" })
        .eq("post_id", post.id);

      if (error) {
        console.error("Failed to load likes", error);
        return;
      }

      const usersWhoLiked = data?.map(like => like.user_id) ?? [];

      setLikeCount(usersWhoLiked.length);
      setLiked(usersWhoLiked.includes(USER_ID));
    };

    loadLikes();
  }, [post?.id, USER_ID]);

  return (
    <>
      <Card
        sx={{
          width: "100%",
          maxWidth: 680,
          p: 2,
          borderRadius: 4,
          mb: 4,
        }}
      >

        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
          <Avatar src={loggedInUser?.avatar} />
          <Typography sx={{ fontWeight: 600 }}>{post?.author?.first_name} {post?.author?.last_name}</Typography>
          <Typography sx={{ color: "gray", fontSize: 12 }}>20m</Typography>
        </Box>
        <Typography sx={{ mb: 1 }}>{post?.content}</Typography>
        {post?.image_urls?.length > 0 && (
          <Box
            sx={{
              width: "100%",
              display: "grid",
              gap: 1,
              gridTemplateAreas:
                post.image_urls.length === 1
                  ? `"img1"`
                  : post.image_urls.length === 2
                    ? `"img1 img2"`
                    : post.image_urls.length === 3
                      ? `"img1 img2" "img1 img3"`
                      : `"img1 img2" "img3 img4"`,
              gridTemplateColumns: post.image_urls.length === 1 ? "1fr" : "1fr 1fr",
              gridTemplateRows: post.image_urls.length <= 2 ? "1fr" : "1fr 1fr",
              aspectRatio: post.image_urls.length === 1 ? "16/9" : "1",
              mb: 2,
            }}
          >
            {post?.image_urls?.slice(0, 4).map((src, index) => (
              <Box
                key={index}
                component="img"
                src={src}
                onClick={() => setOpenImage(src)}
                sx={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: 2,
                  gridArea: `img${index + 1}`,
                  cursor: "pointer",
                }}
              />
            ))}
          </Box>
        )}

        <Box sx={{ mt: 1 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography sx={{ fontSize: 14, color: "gray" }}>
              {likeCount} Likes •
              {commentCount} Comments
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-around",
              borderTop: "1px solid #e60000ff",
              borderBottom: "1px solid #c01515ff",
              py: 1,
            }}
          >

            <Button
              startIcon={liked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
              sx={{ textTransform: "none" }}
              onClick={handleLike}
            >
              Like
            </Button>

            <Button
              startIcon={<ReviewsIcon />}
              sx={{ textTransform: "none" }}
              onClick={() => setShowComments((prev) => !prev)}
            >
              Comments
            </Button>
          </Box>

          {showComments && (
            <Box sx={{ mt: 2 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />

              <Button
                sx={{ mt: 1 }}
                size="small"
                variant="contained"
                onClick={async () => {
                  if (!loggedInUser) return alert("Login to comment!");
                  if (!commentText.trim()) return;

                  try {
                    const { data, error } = await supabase
                      .from("comments")
                      .insert([
                        {
                          post_id: post.id,
                          user_id: USER_ID,
                          text: commentText,
                        },
                      ])
                      .select("*")
                      .single();

                    if (error) throw error;

                    if (data) {
                      const newCommentWithUser = { ...data, user: loggedInUser };
                      setComments((prev) => [...prev, newCommentWithUser]);
                      if (onCommentAdded) onCommentAdded(newCommentWithUser, post.id);
                      setCommentText("");
                    }

                  } catch (err) {
                    console.error("Comment failed", err);
                    alert("Comment failed");
                  }
                }}
              >
                Post
              </Button>

              <Box
                sx={{
                  mt: 2,
                  maxHeight: 200,
                  overflowY: "auto",
                  border: "1px solid #eee",
                  borderRadius: 2,
                  p: 1,
                  backgroundColor: "#fafafa",
                }}
              >
                {loadingComments && <p>Loading comments...</p>}
                {error && <p style={{ color: "red" }}>{error}</p>}

                {comments.slice().reverse().map((c: CommentType) => (
                  <Box
                    key={c.id}
                    sx={{
                      mb: 1,
                      p: 1,
                      bgcolor: "#f5f5f5",
                      borderRadius: 1,
                    }}
                  >
                    <b>{c.user?.first_name || "Unknown"}:</b> {c.text}
                  </Box>
                ))}

                {!loadingComments && comments.length === 0 && (
                  <p style={{ fontStyle: "italic", color: "#888" }}>No comments yet</p>
                )}
              </Box>

            </Box>
          )}
        </Box>
      </Card>

      <Dialog
        open={!!openImage}
        onClose={() => setOpenImage(null)}
        maxWidth="md"
        BackdropProps={{
          sx: {
            backgroundColor: "rgba(0,0,0,0.95)",
          },
        }}
        PaperProps={{
          sx: {
            backgroundColor: "transparent",
            boxShadow: "none",
          },
        }}
      >
        <Box sx={{ position: "relative" }}>
          <IconButton
            onClick={() => setOpenImage(null)}
            sx={{ position: "absolute", top: 8, right: 50, color: "white", zIndex: 2 }}
          >
            <CloseIcon />
          </IconButton>

          {openImage && (
            <IconButton
              component="a"
              href={openImage}
              download
              sx={{ position: "absolute", top: 8, right: 8, color: "white", zIndex: 2 }}
            >
              <DownloadIcon />
            </IconButton>
          )}

          {openImage && (
            <img
              src={openImage}
              style={{
                maxWidth: "100%",
                maxHeight: "80vh",
                display: "block",
                margin: "auto",
              }}
            />
          )}
        </Box>
      </Dialog>
    </>
  );
};
export default PostCard;