import React, { createContext, useContext } from 'react';

export type ProjectPaths = {
  project?: string;
  assetBase: string;
  stockBase: string;
};

const DEFAULT_PATHS: ProjectPaths = {
  project: undefined,
  assetBase: 'assets',
  stockBase: 'stock',
};

const ProjectPathsContext = createContext<ProjectPaths>(DEFAULT_PATHS);

export const ProjectPathsProvider: React.FC<{
  project?: string;
  children: React.ReactNode;
}> = ({ project, children }) => {
  const value: ProjectPaths = project
    ? {
        project,
        assetBase: `projects/${project}/assets`,
        stockBase: `projects/${project}/stock`,
      }
    : DEFAULT_PATHS;

  return (
    <ProjectPathsContext.Provider value={value}>
      {children}
    </ProjectPathsContext.Provider>
  );
};

export function useProjectPaths(): ProjectPaths {
  return useContext(ProjectPathsContext);
}
