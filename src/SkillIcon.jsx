import {
  SiFastapi, SiGit, SiGithub, SiJavascript, SiJupyter, SiLinux, SiMysql,
  SiPydantic, SiReact, SiRender, SiScikitlearn, SiSqlalchemy, SiSqlite,
  SiSwagger, SiVercel
} from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';
import {
  LuBoxes, LuDatabase, LuFileChartColumn, LuFolderTree, LuMonitor,
  LuNetwork, LuServer, LuTableProperties, LuUnplug, LuWaypoints
} from 'react-icons/lu';

function PythonLogo() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em">
      {['#3776ab', '#ffd343'].map((color, index) => (
        <path key={color} transform={index ? 'rotate(180 12 12)' : undefined}
          fill={color} fillRule="evenodd"
          d="M12 0C7 0 6.5 1.4 6.5 3.5V6H12v1H4C1.2 7 0 9 0 12.4S1.2 18 4 18h1.5v-2.4A4.1 4.1 0 0 1 9.6 11.5h4.8a3.1 3.1 0 0 0 3.1-3.1V3.5C17.5 1.4 17 0 12 0ZM9 2a1 1 0 1 1 0 2 1 1 0 1 1 0-2"/>
      ))}
    </svg>
  );
}

const icons = {
  Python: [PythonLogo],
  SQL: [LuDatabase],
  'React.js': [SiReact, '#61dafb'],
  JavaScript: [SiJavascript, '#f7df1e'],
  FastAPI: [SiFastapi, '#009688'],
  'REST APIs': [LuUnplug],
  CRUD: [LuTableProperties],
  'SQLAlchemy ORM': [SiSqlalchemy, '#dc4141'],
  Pydantic: [SiPydantic, '#e92063'],
  MySQL: [SiMysql, '#46a6d4'],
  SQLite: [SiSqlite, '#44a5dd'],
  'Scikit-learn': [SiScikitlearn, '#f7931e'],
  'TF-IDF': [LuFileChartColumn],
  'Cosine Similarity': [LuWaypoints],
  Git: [SiGit, '#f05032'],
  GitHub: [SiGithub, '#fff'],
  Linux: [SiLinux, '#fcc624'],
  'VS Code': [VscVscode, '#23a8f2'],
  'Jupyter Notebook': [SiJupyter, '#f37626'],
  'Swagger UI': [SiSwagger, '#85ea2d'],
  Render: [SiRender, '#fff'],
  Vercel: [SiVercel, '#fff'],
  'Object-Oriented Programming': [LuBoxes],
  'Data Structures and Algorithms': [LuFolderTree],
  'Database Management Systems': [LuServer],
  'Operating Systems': [LuMonitor],
  'Computer Networks': [LuNetwork]
};

export default function SkillIcon({ skill }) {
  const [Icon, color = '#ff674e'] = icons[skill] ?? [LuBoxes];
  return (
    <span className="skill-icon" aria-hidden="true" style={{ color }}>
      <Icon />
    </span>
  );
}
