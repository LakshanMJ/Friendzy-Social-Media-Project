const BASE_URL = "http://localhost:4000";

export const createPost = async (post: any) => {
  const res = await fetch(`${BASE_URL}/posts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...post,
      likes: [],      // initialize likes array
      comments: []    // initialize comments array
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to create post");
  }

  return res.json();
};


export const fetchPosts = async () => {
  const res = await fetch(`${BASE_URL}/posts`);
  if (!res.ok) throw new Error("Failed to fetch posts");
  return res.json();
};

export const fetchPostsByUser = async (authorId: number) => {
  const res = await fetch(`${BASE_URL}/posts?authorId=${authorId}`);
  if (!res.ok) throw new Error("Failed to fetch user posts");
  return res.json();
};

export const fetchPostById = async (postId: string | number) => {
  const res = await fetch(`${BASE_URL}/posts/${postId}`);
  if (!res.ok) throw new Error("Failed to fetch post");
  return res.json();
};

// export const likePost = async (postId: number, userId: any) => {
//   console.log(postId, 'postId')

//   const res = await fetch(`${BASE_URL}/posts/${postId}`);
//   if (!res.ok) {
//     throw new Error("Post not found");
//   }
//   const post = await res.json();
//   const likes = post.likes || [];
//   const updatedLikes = likes.includes(userId)
//     ? likes.filter((id: number) => id !== userId)
//     : [...likes, userId];
//   const updateRes = await fetch(`${BASE_URL}/posts/${postId}`, {
//     method: "PATCH",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ likes: updatedLikes }),
//   });

//   if (!updateRes.ok) {
//     throw new Error("Like update failed");
//   }
//   return updatedLikes;
// };


export const addComment = async (postId: number, comment: any) => {
  const res = await fetch(`${BASE_URL}/posts/${postId}`);
  const post = await res.json();

  const updatedComments = [...post.comments, comment];

  await fetch(`${BASE_URL}/posts/${postId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ comments: updatedComments })
  });

  return updatedComments;
};

// Update user photo
export const updateUserPhoto = async (userId: string, photo: string): Promise<any> => {
  console.log(userId, 'userId')
  const response = await fetch(`${BASE_URL}/users/${userId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ photo }),
  });

  if (!response.ok) {
    throw new Error("Failed to update photo");
  }

  return response.json(); // returns the updated user object
};

export const fetchUsers = async () => {
  const res = await fetch(`${BASE_URL}/users`);
  if (!res.ok) {
    throw new Error("Failed to fetch users");
  }
  return res.json();
};

export const fetchUserById = async (userId: string) => {
  const res = await fetch(`${BASE_URL}/users/${userId}`);
  if (!res.ok) {
    throw new Error("Failed to fetch user");
  }
  return res.json();
};


const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
export const fetchPlaces = async (query: string): Promise<any[]> => {
  if (!query) return [];

  const res = await fetch(
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
      query
    )}.json?autocomplete=true&limit=5&access_token=${MAPBOX_TOKEN}`
  );

  if (!res.ok) throw new Error("Failed to fetch places");

  const data = await res.json();
  return data.features ?? []; // ✅ always return array
};


export const searchCities = async (query: string) => {
  if (!query) return [];

  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${query}`
  );

  const data = await res.json();

  return data.map((item: any) => ({
    label: item.display_name,
    value: item.display_name,
  }));
};

// Messaging APIs

/* ================= HELPERS ================= */

const handleRes = async (res: Response) => {
  if (!res.ok) throw new Error("API error");
  return res.json();
};

/* ================= APIs ================= */

// 🔥 THIS ONE RETURNS "THE OTHER USER"
export const getMyConversations = async (
  loggedInUserId: string
): Promise<any[]> => {
  // 1. get conversations where logged-in user is a participant
  const conversations = await fetch(
    `${BASE_URL}/conversations`
  ).then(handleRes);

  const users = await fetch(`${BASE_URL}/users`).then(handleRes);

  return conversations
    .filter((c: any) => c.participantIds.includes(loggedInUserId))
    .map((c: any) => {
      const otherUserId = c.participantIds.find(
        (id: string) => id !== loggedInUserId
      );

      const otherUser = users.find(
        (u: any) => u.id === otherUserId
      );

      return {
        id: `${c.id}-${loggedInUserId}`,
        conversationId: c.id,
        first_name: otherUser.first_name,
        last_name: otherUser.last_name
      };
    });
};

export const getMessages = async (
  conversationId: string
): Promise<any[]> => {
  const res = await fetch(
    `${BASE_URL}/messages?conversationId=${conversationId}&_sort=createdAt&_order=asc`
  );
  return handleRes(res);
};

export const sendMessage = async (message: any) => {
  const res = await fetch(`${BASE_URL}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message)
  });

  return handleRes(res);
};

// export 

// Featured Photos APIs

export const getFeaturedPhotos = async (userId: number) => {
  const res = await fetch(`${BASE_URL}/featured_photos/${userId}`);
  return res.ok ? res.json() : null;
};

export const createFeaturedPhotos = async (userId: number, slots: string[]) => {
  const res = await fetch(`${BASE_URL}/featured_photos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: userId, slots }),
  });

  if (!res.ok) throw new Error("Failed to create");
  return res.json();
};

export const updateFeaturedPhotos = async (userId: number, slots: string[]) => {
  const res = await fetch(`${BASE_URL}/featured_photos/${userId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slots }),
  });

  if (!res.ok) throw new Error("Failed to update");
  return res.json();
};

// export const saveFeaturedPhotos = async (userId: number, slots: string[]) => {
//   const existing = await getFeaturedPhotos(userId);

//   if (!existing) {
//     return createFeaturedPhotos(userId, slots);
//   }

//   return updateFeaturedPhotos(userId, slots);
// };

// Featured Reels APIs

export const getFeaturedReels = async (userId: number) => {
  const res = await fetch(`${BASE_URL}/featured_reels/${userId}`);
  return res.ok ? res.json() : null;
};

export const createFeaturedReels = async (userId: number, slots: string[]) => {
  const res = await fetch(`${BASE_URL}/featured_reels`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: userId, slots }),
  });

  if (!res.ok) throw new Error("Failed to create");
  return res.json();
};

export const updateFeaturedReels = async (userId: number, slots: string[]) => {
  const res = await fetch(`${BASE_URL}/featured_reels/${userId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slots }),
  });

  if (!res.ok) throw new Error("Failed to update");
  return res.json();
};