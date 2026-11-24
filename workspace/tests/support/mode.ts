import { test } from "@playwright/test";

import { COLOR_VALUES_BY_MODE } from "../../packages/paper-ui/src/tokens/colors";

export const colors = () => COLOR_VALUES_BY_MODE[test.info().project.use.colorScheme === "dark" ? "dark" : "light"];
