/* eslint-disable perfectionist/sort-imports */
/* eslint-disable react-refresh/only-export-components */
import '~pipra/lib/wdyr';

import { Bird } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { trpc } from '~pipra/lib/trpc';
import '~pipra/styles/loader.css';
import '~pipra/styles/globals.css';

function Loader() {
  const [showLoaderIcon, setShowLoaderIcon] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowLoaderIcon(true), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div id="pipra-loader">
      {showLoaderIcon && <Bird size={48} id="pipra-loader-icon" />}
    </div>
  );
}

export default trpc.withTRPC(dynamic(() => import('./app'), {
  ssr: false,
  loading: Loader,
}));
