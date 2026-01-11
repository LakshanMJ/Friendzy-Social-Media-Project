import { useEffect, useState } from "react";
import Loader from "../Utils/Loader";
import ErrorMessage from "../Utils/ErrorMessage";
import { Box } from "@mui/material";
import CreatePostBox from "../Post/CreatePostBox";
import { supabase } from "../../supabase";
import useSupabaseUser from "../Utils/useSupabaseUser";
import PostCard from "../../components/Post/PostCard";

const Feed = () => {
  const user = useSupabaseUser();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fullProfile, setFullProfile] = useState(null);

  const fetchPosts = async () => {
    const { data, error } = await supabase
      .from("posts")
      .select(`
      *,
      author:profiles (
        id,
        first_name,
        last_name,
        avatar
      )
    `)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data;
  };

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await fetchPosts();
      setPosts(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getMyProfile = async () => {
    if (!user?.id) return;
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    setFullProfile(data);
  };

  const handlePostCreated = (newPost: any) => {
    setPosts(prev => [newPost, ...prev]);
  };

  useEffect(() => {
    if (!user?.id) return;
    loadPosts();
    getMyProfile();
  }, [user]);

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;


  return (
    <Box style={{ padding: "20px" }}>
      <h2>Feed</h2>
      <Box sx={{ mb: 2 }}>
        <CreatePostBox loggedInUser={fullProfile} onPostCreated={handlePostCreated} />
      </Box>
      {posts.length === 0 ? (
        <p>No posts found.</p>
      ) : (
        posts.map(post => (
          <PostCard
            loggedInUser={fullProfile}
            post={post}
            onCommentAdded={(newComment, postId) => {
              setPosts((prevPosts) =>
                prevPosts.map((p) =>
                  p.id === postId
                    ? {
                      ...p,
                      comments: [...(p.comments ?? []), newComment],
                    }
                    : p
                )
              );
            }}
          />
        ))
      )}
    </Box>
  );
}

export default Feed;
