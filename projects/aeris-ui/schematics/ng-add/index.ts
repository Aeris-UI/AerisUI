import { NodePackageInstallTask } from '@angular-devkit/schematics/tasks';
import { addFeatures } from './features';
import { type Rule } from '@angular-devkit/schematics';

import type { AerisNgAddSchema } from './schema';
import { resolveAerisSetup } from './options';
import { readPreviousSetup } from './configure';
import { applyAerisSetup, getApplicationNames } from './workspace';

export function ngAdd(options: AerisNgAddSchema): Rule {
  return install(options, false);
}

export function configure(options: AerisNgAddSchema): Rule {
  return install(options, true);
}

function install(options: AerisNgAddSchema, update: boolean): Rule {
  return async (tree, context) => {
    const applications = await getApplicationNames(tree);
    const previous = update
      ? await readPreviousSetup(tree, context, options, applications)
      : undefined;
    const file = previous && {
      ...previous,
      theme: previous.preset
        ? { preset: previous.preset }
        : previous.seeds
          ? { seeds: previous.seeds }
          : undefined,
    };
    const setup = await resolveAerisSetup(tree, context, options, applications, file);
    const result = await applyAerisSetup(tree, context, setup, previous);
    const added = addFeatures(result, setup.features);
    if (added.length) {
      context.logger.info('Installing optional dependencies: ' + added.join(', '));
      context.addTask(new NodePackageInstallTask());
    }
    return result;
  };
}
