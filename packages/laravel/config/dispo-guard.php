<?php

return [
    // Extra domains to block
    'include' => [
        // 'spamdomain.xyz',
    ],

    // Domains to always allow (wins over include and the built-in list)
    'exclude' => [
        // '33mail.com',
    ],

    'message' => 'Disposable email addresses are not allowed.',
];
