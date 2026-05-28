import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FiEdit } from "react-icons/fi";
import { TbArrowUpRight } from "react-icons/tb";
import { useUser } from '@clerk/clerk-react';

const isMOR = (title = '') => {
    const t = title.toLowerCase();
    return t.includes('makersofresume') || t.includes('mor');
};

export default function HomeProjects({ limit }) {
    const [projects, setProjects] = useState([]);
    const { user } = useUser();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await axios.get('https://backport-backend.vercel.app/api/showprojects');
                setProjects(limit ? response.data.slice(0, limit) : response.data);
            } catch (error) {
                console.error("Error fetching projects", error);
            }
        };
        fetchProjects();
    }, [limit]);

    const isBuiltProject = (project) => project.projectType === 'built' || (!project.projectType && isMOR(project.title));
    const builtProjects = projects.filter(isBuiltProject);
    const buildingProjects = projects.filter((project) => !isBuiltProject(project));

    const renderProject = (project) => {
        const link = project.projlink || project.githublink;
        const CardTag = link ? 'a' : 'div';
        const cardProps = link
            ? { href: link, target: '_blank', rel: 'noopener noreferrer' }
            : {};

        return (
            <li key={project._id} className="relative">
                <CardTag
                    {...cardProps}
                    className="group flex items-start justify-between gap-4 py-4 hover:bg-gray-50 transition px-2 -mx-2 rounded-md"
                >
                    <div className="flex items-start gap-3 min-w-0">
                        {project.logo && (
                            <img
                                src={project.logo}
                                alt={`${project.title} logo`}
                                className="h-10 w-10 rounded-md object-cover border border-gray-100 flex-shrink-0"
                            />
                        )}
                        <div className="flex flex-col gap-1 min-w-0">
                            <h3 className="text-base font-medium text-gray-900 group-hover:underline underline-offset-2">
                                {project.title}
                            </h3>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                {project.desc}
                            </p>
                        </div>
                    </div>
                    {link && (
                        <TbArrowUpRight className="text-gray-400 group-hover:text-gray-900 text-lg flex-shrink-0 mt-1 transition" />
                    )}
                </CardTag>

                {user && (
                    <button
                        onClick={() => navigate(`/show-projects/edit/${project._id}`)}
                        className="absolute top-3 right-8 z-10 text-xs bg-gray-800 text-white p-1.5 rounded hover:bg-gray-700"
                    >
                        <FiEdit className="text-xs" />
                    </button>
                )}
            </li>
        );
    };

    return (
        <section className="flex flex-col gap-8">
            <div className="flex flex-col gap-5">
                <h2 className="text-xl font-semibold text-gray-900">Tools I have built</h2>

                <ul className="flex flex-col divide-y divide-gray-100 border-y border-gray-100">
                    {builtProjects.length > 0 ? (
                        builtProjects.map(renderProject)
                    ) : (
                        <li className="py-4 text-sm text-gray-500">MOR project will appear here.</li>
                    )}
                </ul>
            </div>

            <div className="flex flex-col gap-5">
                <h2 className="text-xl font-semibold text-gray-900">Tools I am building</h2>

                <ul className="flex flex-col divide-y divide-gray-100 border-y border-gray-100">
                    {buildingProjects.length > 0 ? (
                        buildingProjects.map(renderProject)
                    ) : (
                        <li className="py-4 text-sm text-gray-500">New tools will be uploaded here later.</li>
                    )}
                </ul>
            </div>
        </section>
    );
}
