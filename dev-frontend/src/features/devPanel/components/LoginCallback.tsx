import {JSX, useEffect} from "react";
import {useNavigate} from "react-router-dom";
import {setAccessToken, setIdToken} from "../api/client";
import {ENDPOINTS} from "../api/env";

export default function LoginCallback(): JSX.Element | null {
  const navigate = useNavigate();

  console.log("LoginCallback mounted");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const code = params.get("code");
    if (!code) { navigate("/", { replace: true }); return; }

    const returnTo = sessionStorage.getItem("returnTo") || "/";
    sessionStorage.removeItem("returnTo");

    const apiUrl
        = `${ENDPOINTS.callback}?code=${encodeURIComponent(code)}&returnTo=${encodeURIComponent(returnTo)}`;
    window.location.replace(apiUrl);
  }, [navigate]);

  return null;
}
