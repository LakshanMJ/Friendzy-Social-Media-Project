import { Routes, Route, useLocation } from "react-router-dom";
// import { Sidebar } from "./components/Layout/Sidebar";
import Sidebar from "./components/Layout/Sidebar";
import { Header } from "./components/Layout/Header";
import Profile from "./components/Profile/Profile";
import ProtectedRoute from "./components/Auth/ProtectedRoute";
import Friends from "./components/Friends/Friends";
import Photos from "./components/Shared/Photos";
import Reels from "./components/Shared/Reels";
// import FriendProfile from "./components/UserProfile";
import UserProfile from "./components/Profile/UserProfile";
import Messages from "./components/Messages/Messages";
import Register from "./components/Layout/Register";
import CreatePost from "./components/Post/CreatePost";
import Login from "./components/Layout/Login";
import Home from "./components/Layout/Home";

export const App = () => {

  const location = useLocation();
  const hideOn = ["/login", "/register"];
  const showHeader = !hideOn.includes(location.pathname);
  const showSidebar = !hideOn.includes(location.pathname);

  return (
    <>
      {showHeader && <Header />}

      <div style={styles.layout}>
        {showSidebar && <Sidebar />}

        <main style={styles.mainContent}>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Home/>
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            <Route
              path="/friends"
              element={
                <ProtectedRoute>
                  <Friends />
                </ProtectedRoute>
              }
            />

            <Route
              path="/messages"
              element={
                <ProtectedRoute>
                  <Messages />
                </ProtectedRoute>
              }
            />

            <Route
              path="/photos/:userProfileId"
              element={
                <ProtectedRoute>
                  <Photos />
                </ProtectedRoute>
              }
            />

            <Route
              path="/reels/:userProfileId"
              element={
                <ProtectedRoute>
                  <Reels />
                </ProtectedRoute>
              }
            />

            <Route
              path="/create"
              element={
                <ProtectedRoute>
                  <CreatePost />
                </ProtectedRoute>
              }
            />

            <Route
              path="/user_profile/:userProfileId"
              element={
                <ProtectedRoute>
                  <UserProfile />
                </ProtectedRoute>
              }
            />

            <Route path="/register" element={<Register />} />

          </Routes>
        </main>

      </div>
    </>
  );
};

export default App;

const styles = {
  layout: {
    display: "flex",
    // height: "calc(100vh - 60px)",
    height: "100vh",
    marginTop: "0px",
    overflow: "hidden",
  },
  mainContent: {
    flex: 1,
    overflowY: "auto" as const,
    padding: "16px",
    // background: "#f9f9f9",
    background: "#F2F4F7",

  },
};
