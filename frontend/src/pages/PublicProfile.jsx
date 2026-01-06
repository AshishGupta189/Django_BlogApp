import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../config/axios.config";
import defaultProfile from "../static/avatar-placeholder.svg";

const PublicProfile = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const res = await api.get(`/public/profile/${id}/`);
    setUser(res.data.user);
    setPosts(res.data.posts);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#f0f2f5] pt-20 flex justify-center">
      <div className="w-full max-w-[700px] px-4">
        {/* PROFILE CARD */}
        <div className="bg-white rounded-2xl p-6 shadow text-center mb-6">
          <img
            src={
              user?.pic ? `http://127.0.0.1:8000${user.pic}` : defaultProfile
            }
            alt=""
            className="w-28 h-28 rounded-full mx-auto object-cover border"
          />
          <h2 className="text-xl font-semibold mt-3">{user.full_name}</h2>
          <p className="text-sm text-gray-500">{posts.length} Posts</p>
        </div>

        {/* POSTS */}
        {posts.map((post) => (
          <div
            key={post.id}
            className="bg-white rounded-2xl shadow mb-6 overflow-hidden"
          >
            {/* POST HEADER */}
            <div className="flex items-center gap-3 p-4">
              <img
                src={
                  post?.owner.pic
                    ? `http://127.0.0.1:8000${post.owner.pic}`
                    : defaultProfile
                }
                alt=""
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="text-sm font-semibold">{post.owner.full_name}</p>
                <p className="text-xs text-gray-500">
                  {new Date(post.created_at).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>

            {/* POST IMAGE */}
            {post.image && (
              <img
                src={`http://127.0.0.1:8000${post.image}`}
                alt=""
                className="w-full max-h-[500px] object-cover"
              />
            )}

            {/* POST CONTENT */}
            <div className="p-4">
              <p className="text-sm mb-3">{post.description}</p>

              <div className="flex gap-6 text-sm text-gray-600">
                <span>Likes: {post.likes_count}</span>
                <span>Dislikes: {post.dislikes_count}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PublicProfile;
