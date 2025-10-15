import { useState } from "react";
import { useUser } from "../context/UserContext";

export default function ProfileMenu() {
  const { user } = useUser();
  const [open, setOpen] = useState(false);

  if (!user) return null; // don’t show if no user logged in

  return (
    <div className="relative">
      <img
        src={user.avatar || "https://www.gstatic.com/images/branding/product/1x/avatar_circle_blue_512dp.png"}
        alt="Profile"
        className="w-10 h-10 rounded-full cursor-pointer border"
        onClick={() => setOpen(!open)}
      />
      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-white shadow-lg rounded-xl border p-4 z-50">
          <div className="flex items-center gap-3">
            <img
              src={user.avatar || "https://www.gstatic.com/images/branding/product/1x/avatar_circle_blue_512dp.png"}
              alt="avatar"
              className="w-10 h-10 rounded-full"
            />
            <div>
              <h4 className="font-semibold">{user.name}</h4>
              <p className="text-sm text-gray-600">{user.email}</p>
            </div>
          </div>
          <hr className="my-3" />
          <button
            className="w-full text-center text-sm text-red-600 font-medium hover:bg-gray-100 rounded-lg py-1"
            onClick={() => {
              window.location.href = "/login";
            }}
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
