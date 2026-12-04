import { useNavigate } from 'react-router-dom';

export const useGoBack = (fallbackPath: string) => {
  const navigate = useNavigate();

  return () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(fallbackPath, { replace: true });
  };
};
