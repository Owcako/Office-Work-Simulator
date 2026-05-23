import Js from "@eslint/js";
import Globals from "globals";
import React from "eslint-plugin-react";
import React_Hooks from "eslint-plugin-react-hooks";
import React_Refresh from "eslint-plugin-react-refresh";

export default [
    {ignores: ["dist", "node_modules", "Product documents"]},
    Js.configs.recommended,
    {
        files: ["**/*.{js,jsx}"],
        languageOptions: {
            ecmaVersion: 2024,
            globals: Globals.browser,
            parserOptions: {
                ecmaFeatures: {jsx: true},
                sourceType: "module"
            }
        },
        plugins: {
            react: React,
            "react-hooks": React_Hooks,
            "react-refresh": React_Refresh
        },
        settings: {
            react: {
                version: "detect"
            }
        },
        rules: {
            ...React_Hooks.configs.recommended.rules,
            "react/jsx-uses-vars": "error",
            "react-refresh/only-export-components": ["warn", {allowConstantExport: true}],
            "no-unused-vars": ["error", {argsIgnorePattern: "^_"}]
        }
    }
];
