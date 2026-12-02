import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function HashRouteCanonicalizer({ isEnabled }: Readonly<{ isEnabled: boolean }>) {
  const navigate = useNavigate();

  useEffect(() => {
    if (isEnabled && window.location.hash.length === 0) {
      navigate('/', { replace: true });
    }
  }, [isEnabled, navigate]);

  return null;
}
