import { Box, Card, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import ArticleIcon from "@mui/icons-material/Article";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../supabase";
import ProfilePicture from "./ProfilePicture";
import BioCard from "./BioCard/BioCard";
import { FeaturedPhotos } from "./FeaturedPhotos";
import CreatePostBox from "../../components/Post/CreatePostBox";
import PostCard from "../../components/Post/PostCard";
import ProfileTile from "./ProfileTile";
import useSupabaseUser from "../../components/Utils/useSupabaseUser";
import FeaturedReals from "./FeaturedReels";

const Profile = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);

  const user = useSupabaseUser();
  const USER_ID = user?.id;

  const loadPosts = async () => {
    if (!USER_ID) return;

    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from("posts")
        .select(
          `
          *,
          author:profiles (
            id,
            first_name,
            last_name,
            avatar
          )
        `
        )
        .eq("author_id", USER_ID)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (err: any) {
      setError(err.message || "Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = (newPost: any) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  useEffect(() => {
    if (!user?.id) return;

    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select(
          "id, first_name, last_name, email, city, gender, relationship, languages, birthday, avatar"
        )
        .eq("id", user.id)
        .single();

      if (data) setProfile(data);
    };

    fetchProfile();
  }, [user]);

  useEffect(() => {
    loadPosts();
  }, [USER_ID]);

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          md: "1fr 2fr",
        },
        gap: 2,
        minHeight: "100vh",
        background: "#F2F4F7",
      }}
    >
      <Box sx={{ px: { xs: 1, sm: 2 } }}>
        <ProfilePicture loggedInUser={user} />
        <BioCard loggedInUser={user} letEdit={true} />

        <Card sx={{ mt: 2, p: 2, borderRadius: 2 }}>
          <Box
            sx={{
              width: "100%",
              aspectRatio: "4 / 3",
              overflow: "hidden",
            }}
          >
            <FeaturedPhotos loggedInUser={user} letEdit={true} />
          </Box>
        </Card>

        <Card sx={{ mt: 2, p: 2, borderRadius: 2 }}>
          <Box
            sx={{
              width: "100%",
              aspectRatio: "4 / 3",
              overflow: "hidden",
            }}
          >
            <FeaturedReals loggedInUser={user} letEdit={true}/>
          </Box>
        </Card>
      </Box>

      <Box sx={{ px: { xs: 1, sm: 2 } }}>
        <Typography
          sx={{
            mb: 2,
            fontWeight: 700,
            fontSize: { xs: 28, sm: 36, md: 48 },
            textAlign: { xs: "center", md: "left" },
          }}
        >
          {profile?.first_name} {profile?.last_name}
        </Typography>

        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: { xs: "center", md: "flex-start" },
            gap: 2,
            mb: 2,
          }}
        >
          <ProfileTile
            title="Friends"
            value="128K"
            icon={<ArticleIcon fontSize="small" />}
            onClick={() => navigate("/friends")}
          />
          <ProfileTile
            title="Profile Views"
            value={1204}
            icon={<PeopleAltIcon fontSize="small" />}
          />
          <ProfileTile
            title="X"
            value="60%"
            icon={<PersonAddAlt1Icon fontSize="small" />}
          />
        </Box>

        <Box sx={{ mb: 2 }}>
          <CreatePostBox
            loggedInUser={profile}
            onPostCreated={handlePostCreated}
          />
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: { xs: "center", md: "flex-start" },
            gap: 2,
          }}
        >
          {posts.length === 0 ? (
            <Typography color="text.secondary">
              No posts found.
            </Typography>
          ) : (
            posts.map((post) => (
              <Box key={post.id} sx={{ width: "100%", maxWidth: 720 }}>
                <PostCard
                  loggedInUser={profile}
                  post={post}
                  onCommentAdded={(newComment, postId) => {
                    setPosts((prev) =>
                      prev.map((p) =>
                        p.id === postId
                          ? {
                              ...p,
                              comments: [
                                ...(p.comments ?? []),
                                newComment,
                              ],
                            }
                          : p
                      )
                    );
                  }}
                />
              </Box>
            ))
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Profile;
