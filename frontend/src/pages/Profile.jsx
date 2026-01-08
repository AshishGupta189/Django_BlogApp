import { useEffect, useRef, useState } from "react";
import { FaPencilAlt } from "react-icons/fa";
import api from "../config/axios.config";
import defaultProfile from "../static/avatar-placeholder.svg";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [description, setDescription] = useState("");
  const [postImage, setPostImage] = useState(null);
  const [showPostBox, setShowPostBox] = useState(false);
  const [editDob, setEditDob] = useState(false);
  const [dobValue, setDobValue] = useState("");
  const isLoggingOut = useRef(false);
  const fileRef = useRef();
  const postImgRef = useRef();
  const navigate = useNavigate();
  const showError = (err) => {
    const msg =
      err?.response?.data?.message ||
      err?.response?.data?.error ||
      "Something went wrong";
      
    toast.error(msg);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await api.get("/profile/");
        const postRes = await api.get("/posts/");

        setUser(profileRes.data);
        setDobValue(profileRes.data.dob);
        setPosts(postRes.data);
      } catch (err) {
        if (isLoggingOut.current) return;
        showError(err);
        navigate("/login");
      }

      return () => {}; 
    };
    fetchData();
  }, []);

  const saveDob = async () => {
    try {
      if (!dobValue || dobValue > new Date().toISOString().split("T")[0]) {
        toast.error("Invalid DOB");
        return;
      }
      await api.patch("/profile/", { dob: dobValue });
      setUser({ ...user, dob: dobValue });
      setEditDob(false);
      toast.success("DOB updated");
    } catch (err) {
      showError(err);
    }
  };
  const changePic = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append("pic", file);

      const res = await api.patch("/profile/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setUser(res.data);
      toast.success("Profile picture updated");
    } catch (err) {
      showError(err);
    }
  };

  const shareProfile = () => {
    const url = `${window.location.origin}/u/${user.id}`;
    navigator.clipboard.writeText(url);
    toast.success("Profile link copied!");
  };
  const createPost = async () => {
    try {
      const formData = new FormData();
      if (description) formData.append("description", description);
      if (postImage) formData.append("image", postImage);

      const res = await api.post("/posts/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setPosts([res.data, ...posts]);
      setDescription("");
      setPostImage(null);
      setShowPostBox(false);
      toast.success("Post created");
    } catch (err) {
      showError(err);
    }
  };

  /* ================= DELETE POST ================= */
  const deletePost = async (id) => {
    try {
      await api.delete(`/posts/${id}/`);
      setPosts(posts.filter((p) => p.id !== id));
      toast.success("Post deleted");
    } catch (err) {
      showError(err);
    }
  };

  /* ================= LIKE ================= */
  const likePost = async (id) => {
    try {
      await api.post(`/posts/${id}/like/`);
      refreshPosts();
    } catch (err) {
      showError(err);
    }
  };

  /* ================= DISLIKE ================= */
  const dislikePost = async (id) => {
    try {
      await api.post(`/posts/${id}/dislike/`);
      refreshPosts();
    } catch (err) {
      showError(err);
    }
  };

  const refreshPosts = async () => {
    try {
      const res = await api.get("/posts/");
      setPosts(res.data);
    } catch (err) {
      showError(err);
    }
  };

  const handleLogout = async () => {
    try {
      isLoggingOut.current = true;
      await api.post("/logout/");
      toast.success("Logged out successfully");
      navigate("/login");
    } catch (err) {
      toast.error("Logout failed");
    }
  };
  if (!user) return null;

  return (
    <div className="w-screen h-screen bg-[#dce1e6] pt-20 flex justify-around">
      {/* LEFT */}
      <div className="w-[20%] h-[50%] bg-white rounded-xl flex flex-col items-center gap-2 py-6">
        <div
          className="w-[120px] h-[120px] rounded-full relative cursor-pointer"
          onClick={() => fileRef.current.click()}
        >
          <img
            src={user.pic || defaultProfile}
            className="w-full h-full rounded-full object-cover"
          />
          <FaPencilAlt className="absolute bottom-2 right-2 bg-white p-1 rounded-full text-sm" />
        </div>

        <input
          type="file"
          hidden
          accept="image/*"
          ref={fileRef}
          onChange={changePic}
        />

        <h2 className="font-semibold">{user.full_name}</h2>
        <h2 className="text-gray-600 text-sm">{user.email}</h2>

        <div className="flex items-center gap-2">
          {editDob ? (
            <>
              <input
                type="date"
                value={dobValue}
                onChange={(e) => setDobValue(e.target.value)}
                className="border px-2 py-1 rounded text-sm"
              />
              <button onClick={saveDob} className="text-green-600 text-sm">
                Save
              </button>
            </>
          ) : (
            <>
              <h2 className="text-sm">
                DOB:{" "}
                {new Date(user.dob).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </h2>
              <FaPencilAlt
                onClick={() => setEditDob(true)}
                className="cursor-pointer text-xs"
              />
            </>
          )}
        </div>

        <p
          onClick={shareProfile}
          className="text-blue-600 cursor-pointer text-sm"
        >
          Share Profile
        </p>
      </div>

      {/* RIGHT */}
      <div className="w-[70%] h-full  rounded-xl p-4 overflow-y-auto">
        <div className="flex justify-between">
          <button
            onClick={() => setShowPostBox(!showPostBox)}
            className="bg-blue-600 text-white px-6 py-2 rounded-md mb-4"
          >
            {showPostBox ? "Cancel" : "Add Post"}
          </button>
          <button className="bg-red-600 text-white px-6 py-2 rounded-md mb-4 cursor-pointer" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {showPostBox && (
          <div className="bg-white rounded-xl p-4 mb-6 shadow">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border rounded-md p-3 resize-none"
              placeholder="What's on your mind?"
            />

            {postImage && (
              <img
                src={URL.createObjectURL(postImage)}
                className="w-full h-[250px] object-cover rounded-lg mt-3"
              />
            )}

            <div className="flex justify-between mt-4">
              <button
                onClick={createPost}
                className="bg-blue-600 text-white px-6 py-2 rounded-md"
              >
                Post
              </button>

              <label className="text-blue-600 cursor-pointer">
                Add Image
                <input
                  type="file"
                  hidden
                  ref={postImgRef}
                  onChange={(e) => setPostImage(e.target.files[0])}
                />
              </label>
            </div>
          </div>
        )}

        {posts.map((post) => (
          <div key={post.id} className="bg-white rounded-xl p-4 mb-4 shadow">
            <div className="flex items-center gap-3 relative">
              <img
                src={post.owner?.pic || defaultProfile}
                className="w-[45px] h-[45px] rounded-full"
              />
              <strong className="text-sm">{post.owner?.full_name}</strong>

              <span
                onClick={() => deletePost(post.id)}
                className="absolute right-2 cursor-pointer"
              >
                ✕
              </span>
            </div>
            <p className="text-xs text-gray-500">
              {new Date(post.created_at).toLocaleString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
            <p className="text-sm mt-2">{post.description}</p>

            {post.image && (
              <img
                src={post.image}
                className="w-full max-h-[350px] object-cover rounded-lg mt-3"
              />
            )}

            <div className="flex gap-6 mt-3">
              <button onClick={() => likePost(post.id)}>
                <span className="p-2 px-7 bg-blue-200 rounded cursor-pointer">
                  👍 {post.likes_count}
                </span>
              </button>
              <button onClick={() => dislikePost(post.id)}>
                <span className="p-2 px-7 bg-red-200 rounded cursor-pointer">
                  👎 {post.dislikes_count}
                </span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Profile;
