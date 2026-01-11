import { Box, Card, Typography } from "@mui/material";
import CreatePostBox from "../components/Feed/CreatePostBox";
import { useEffect, useState } from "react";
import ArticleIcon from "@mui/icons-material/Article";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import { useNavigate } from "react-router-dom";
import useSupabaseUser from "../components/Feed/useSupabaseUser";
import { useParams } from "react-router-dom";
import ProfilePicture from "./ProfilePicture";
import { supabase } from "../../supabase";
import BioCard from "./BioCard/BioCard";
import { FeaturedPhotos } from "./FeaturedPhotos";
import FeaturedReals from "./FeaturedReels";
import ProfileTile from "./ProfileTile";
import PostCard from "../../components/Post/PostCard";

const UserProfile = () => {
  const navigate = useNavigate();
  const { userProfileId } = useParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);

  const handlePostCreated = (newPost: any) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  useEffect(() => {
    if (!userProfileId) return;

    const fetchPosts = async () => {
      const { data } = await supabase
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
        .eq("author_id", userProfileId)
        .order("created_at", { ascending: false });

      setPosts(data || []);
    };

    fetchPosts();
  }, [userProfileId]);

  const fetchUserProfile = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id, first_name, last_name, email, city, gender, relationship, languages, birthday, avatar"
        )
        .eq("id", userProfileId)
        .single();

      if (error) throw error;

      setUserProfile(data);
    } catch (err: any) {
      console.error("Error fetching user profile:", err.message);
    }
  };

  useEffect(() => {
    if (!userProfileId) return;

    fetchUserProfile();
  }, [userProfileId]);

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
        <ProfilePicture loggedInUser={userProfile} />
        <BioCard loggedInUser={userProfile} letEdit={false} />

        <Card sx={{ mt: 2, p: 2, borderRadius: 2 }}>
          <Box
            sx={{
              width: "100%",
              aspectRatio: "4 / 3",
              overflow: "hidden",
            }}
          >
            <FeaturedPhotos loggedInUser={userProfile} letEdit={false} />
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
            <FeaturedReals loggedInUser={userProfile} letEdit={false} />
          </Box>
        </Card>
      </Box>

      {/* RIGHT CONTENT */}
      <Box sx={{ px: { xs: 1, sm: 2 } }}>
        <Typography
          sx={{
            mb: 2,
            fontWeight: 700,
            fontSize: { xs: 28, sm: 36, md: 48 },
            textAlign: { xs: "center", md: "left" },
          }}
        >
          `${userProfile?.first_name} {userProfile?.last_name} - user`
        </Typography>

        {/* STATS */}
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

        {/* CREATE POST */}
        {/* <Box sx={{ mb: 2 }}>
          <CreatePostBox
            loggedInUser={userProfile}
            onPostCreated={handlePostCreated}
          />
        </Box> */}

        {/* POSTS */}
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
                  loggedInUser={userProfile}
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

export default UserProfile;
