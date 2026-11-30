// Backend ka address .env se aata hai
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const uploadImage = async (file) => {
  const token = localStorage.getItem("adminToken");
  const body = new FormData();
  body.append("image", file);

  try {
    const res = await fetch(API_URL + "/api/admin/upload", {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
      body,
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.message || "Upload nahi hua");
      return null;
    }
    return data.url;
  } catch (err) {
    // Server na mile to bhi Uploading... atke nahi
    alert("Upload nahi hua, dobara try karo");
    return null;
  }
};

export const showImage = (url) => {
  if (!url) return "";
  return url.startsWith("/") ? API_URL + url : url;
};

export default uploadImage;