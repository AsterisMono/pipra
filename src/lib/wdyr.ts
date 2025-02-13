/* eslint-disable node/prefer-global/process */
/* eslint-disable ts/no-require-imports */
import React from 'react';

if (process.env.NODE_ENV === 'development') {
  const whyDidYouRender = require('@welldone-software/why-did-you-render');
  whyDidYouRender(React, {
    logOnDifferentValues: true,
    include: [/./],
    titleColor: 'green',
  });
}
