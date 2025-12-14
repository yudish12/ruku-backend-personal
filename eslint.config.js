import js from "@eslint/js";
import importPlugin from "eslint-plugin-import";
import nPlugin from "eslint-plugin-n";
import promisePlugin from "eslint-plugin-promise";

export default [
  // Base recommended rules
  js.configs.recommended,

  // Global configuration
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        console: "readonly",
        process: "readonly",
        Buffer: "readonly",
        __dirname: "readonly",
        __filename: "readonly",
        global: "readonly",
        module: "readonly",
        require: "readonly",
        exports: "readonly",
      },
    },
    plugins: {
      import: importPlugin,
      n: nPlugin,
      promise: promisePlugin,
    },
    rules: {
      // General JavaScript best practices
      "no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_|next",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          args: "after-used",
        },
      ],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "no-debugger": "error",
      "no-duplicate-imports": "error",
      "no-unreachable": "error",
      "no-var": "error",
      "prefer-const": "error",
      "prefer-arrow-callback": "error",
      "prefer-template": "error",
      "object-shorthand": "error",
      "no-useless-return": "error",
      "no-useless-concat": "error",
      "no-useless-constructor": "error",
      "no-else-return": "warn",
      "no-empty-function": "warn",
      "no-implicit-coercion": "warn",
      "no-return-await": "error",
      "require-await": "warn",

      // Import/Export rules
      "import/no-unresolved": "error",
      "import/no-unused-modules": "warn",
      "import/no-duplicates": "error",
      "import/order": [
        "error",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            "parent",
            "sibling",
            "index",
          ],
          "newlines-between": "always",
          alphabetize: {
            order: "asc",
            caseInsensitive: true,
          },
        },
      ],
      "import/newline-after-import": "error",
      "import/no-absolute-path": "error",
      "import/no-self-import": "error",
      "import/no-cycle": ["error", { maxDepth: 3 }],
      "import/no-useless-path-segments": "error",
      "import/no-unused-modules": "off", // Can be slow, enable if needed

      // Node.js specific rules
      "n/no-missing-import": "off", // Handled by import/no-unresolved
      "n/no-extraneous-import": "error",
      "n/no-unpublished-import": "warn",
      "n/no-process-exit": "warn",
      "n/no-sync": "warn",
      "n/prefer-global/buffer": "error",
      "n/prefer-global/process": "error",
      "n/prefer-promises/fs": "warn",

      // Promise/Async rules
      "promise/always-return": ["error", { ignoreLastCallback: true }],
      "promise/catch-or-return": "error",
      "promise/no-nesting": "warn",
      "promise/no-promise-in-callback": "warn",
      "promise/no-return-wrap": "error",
      "promise/param-names": "error",
      "promise/prefer-await-to-callbacks": "warn",
      "promise/prefer-await-to-then": "warn",

      // Code quality
      "no-magic-numbers": [
        "warn",
        {
          ignore: [
            0,
            1,
            -1,
            200,
            201,
            204, // HTTP success codes
            400,
            401,
            403,
            404,
            409, // HTTP client error codes
            500,
            502,
            503, // HTTP server error codes
            11000, // MongoDB duplicate key error code
          ],
          ignoreArrayIndexes: true,
          ignoreDefaultValues: true,
          detectObjects: false,
        },
      ],
      "max-depth": ["warn", 4],
      "max-lines-per-function": ["warn", { max: 100 }],
      "max-params": ["warn", 4],
      complexity: ["warn", 10],

      // Formatting and Wrapping rules
      "max-len": [
        "error",
        {
          code: 100,
          tabWidth: 4,
          ignoreUrls: true,
          ignoreStrings: true,
          ignoreTemplateLiterals: true,
          ignoreRegExpLiterals: true,
          ignoreComments: false,
        },
      ],
      "operator-linebreak": [
        "error",
        "after",
        {
          overrides: {
            "?": "before",
            ":": "before",
            "||": "before",
            "&&": "before",
          },
        },
      ],
      "object-curly-newline": [
        "error",
        {
          ObjectExpression: {
            multiline: true,
            minProperties: 2,
            consistent: true,
          },
          ObjectPattern: {
            multiline: true,
            minProperties: 2,
            consistent: true,
          },
          ImportDeclaration: {
            multiline: true,
            minProperties: 3,
            consistent: true,
          },
          ExportDeclaration: {
            multiline: true,
            minProperties: 3,
            consistent: true,
          },
        },
      ],
      "array-element-newline": [
        "error",
        {
          ArrayExpression: "consistent",
          ArrayPattern: { minItems: 3 },
        },
      ],
      "function-call-argument-newline": ["error", "consistent"],
      "newline-per-chained-call": ["error", { ignoreChainWithDepth: 2 }],
      "comma-dangle": [
        "error",
        {
          arrays: "always-multiline",
          objects: "always-multiline",
          imports: "always-multiline",
          exports: "always-multiline",
          functions: "always-multiline",
        },
      ],
      quotes: ["error", "double", { avoidEscape: true, allowTemplateLiterals: true }],
      semi: ["error", "never"],
      indent: [
        "error",
        4,
        {
          SwitchCase: 1,
          VariableDeclarator: 1,
          outerIIFEBody: 1,
          MemberExpression: 1,
          FunctionDeclaration: {
            parameters: 1,
            body: 1,
          },
          FunctionExpression: {
            parameters: 1,
            body: 1,
          },
          CallExpression: {
            arguments: 1,
          },
          ArrayExpression: 1,
          ObjectExpression: 1,
          ImportDeclaration: 1,
          flatTernaryExpressions: false,
          ignoredNodes: [
            "TemplateLiteral *",
            "JSXElement",
            "JSXElement > *",
            "JSXAttribute",
            "JSXIdentifier",
            "JSXNamespacedName",
            "JSXMemberExpression",
            "JSXSpreadAttribute",
            "JSXExpressionContainer",
            "JSXOpeningElement",
            "JSXClosingElement",
            "JSXFragment",
            "JSXOpeningFragment",
            "JSXClosingFragment",
            "JSXText",
            "JSXEmptyExpression",
            "JSXSpreadChild",
            "TSTypeParameterInstantiation",
            "FunctionExpression > .params[decorators.length > 0]",
            "FunctionExpression > .params > :matches(Decorator, :not(:first-child))",
            "ClassBody > .methods[decorators.length > 0] > .key[decorators.length > 0]",
          ],
          ignoreComments: false,
        },
      ],
      "brace-style": ["error", "1tbs", { allowSingleLine: true }],
      "comma-spacing": ["error", { before: false, after: true }],
      "comma-style": ["error", "last"],
      "key-spacing": [
        "error",
        {
          beforeColon: false,
          afterColon: true,
          mode: "strict",
        },
      ],
      "keyword-spacing": [
        "error",
        {
          before: true,
          after: true,
          overrides: {
            return: { after: true },
            throw: { after: true },
            case: { after: true },
          },
        },
      ],
      "space-before-blocks": "error",
      "space-before-function-paren": [
        "error",
        {
          anonymous: "always",
          named: "never",
          asyncArrow: "always",
        },
      ],
      "space-in-parens": ["error", "never"],
      "space-infix-ops": "error",
      "space-unary-ops": [
        "error",
        {
          words: true,
          nonwords: false,
          overrides: {
            "!": true,
          },
        },
      ],
      "arrow-spacing": ["error", { before: true, after: true }],
      "block-spacing": ["error", "always"],
      "object-curly-spacing": ["error", "always"],
      "array-bracket-spacing": ["error", "never"],
      "computed-property-spacing": ["error", "never"],
      "no-trailing-spaces": ["error", { skipBlankLines: false, ignoreComments: false }],
      "no-multiple-empty-lines": ["error", { max: 1, maxEOF: 0, maxBOF: 0 }],
      "eol-last": ["error", "always"],
      "padded-blocks": ["error", "never"],
      "no-whitespace-before-property": "error",
      "no-multi-spaces": [
        "error",
        {
          ignoreEOLComments: false,
          exceptions: {
            Property: true,
            BinaryExpression: false,
            VariableDeclarator: true,
            ImportDeclaration: true,
          },
        },
      ],
    },
  },

  // Configuration for specific file patterns
  {
    files: ["**/*.test.js", "**/*.spec.js"],
    
  },

  // Ignore patterns
  {
    ignores: [
      "node_modules/**",
      "drizzle/**",
      "*.config.js",
      ".env*",
      "dist/**",
      "build/**",
    ],
  },
];
