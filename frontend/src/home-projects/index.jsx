import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FiEdit } from "react-icons/fi";
import { TbArrowUpRight } from "react-icons/tb";
import { useUser } from '@clerk/clerk-react';
import Reveal from '@/motion/Reveal';
import { useSpotlight } from '@/motion/useSpotlight';

const isMOR = (title = '') => {
    const t = title.toLowerCase();
    return t.includes('makersofresume') || t.includes('mor');
};

function ProjectSkeleton() {
    return (
        <ul className="flex flex-col divide-y divide-gray-100 border-y border-gray-100">
            {[0, 1].map((row) => (
                <li key={row} className="flex items-start gap-3 py-4 px-2">
                    <div className="skeleton h-10 w-10 flex-shrink-0 rounded-md" />
                    <div className="flex w-full flex-col gap-2">
                        <div className="skeleton h-4 w-1/3 rounded" />
                        <div className="skeleton h-3 w-3/4 rounded" />
                    </div>
                </li>
            ))}
        </ul>
    );
}

export default function HomeProjects({ limit }) {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useUser();
    const navigate = useNavigate();
    const spotlight = useSpotlight();

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await axios.get('https://backport-backend.vercel.app/api/showprojects');
                setProjects(limit ? response.data.slice(0, limit) : response.data);
            } catch (error) {
                console.error("Error fetching projects", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, [limit]);

    const groupOf = (project) => {
        if (project.projectType === 'pet') return 'pet';
        if (project.projectType === 'built' || (!project.projectType && isMOR(project.title))) return 'built';
        return 'building';
    };

    const builtProjects = projects.filter((project) => groupOf(project) === 'built');
    const buildingProjects = projects.filter((project) => groupOf(project) === 'building');
    const petProjects = projects.filter((project) => groupOf(project) === 'pet');

    const renderProject = (project, index) => {
        const link = project.projlink || project.githublink;
        const CardTag = link ? 'a' : 'div';
        const cardProps = link
            ? { href: link, target: '_blank', rel: 'noopener noreferrer' }
            : {};

        return (
            <Reveal as="li" key={project._id} delay={index * 70} className="group relative">
                <CardTag
                    {...cardProps}
                    onMouseMove={spotlight.onMouseMove}
                    className="spotlight group relative flex items-start justify-between gap-4 overflow-hidden rounded-md px-2 -mx-2 py-4 transition-transform duration-500 hover:translate-x-1"
                    style={{ transitionTimingFunction: 'var(--ease-out-expo)' }}
                >
                    <div className="relative flex items-start gap-3 min-w-0">
                        {project.logo && (
                            <img
                                src={project.logo}
                                alt={`${project.title} logo`}
                                loading="lazy"
                                className="h-10 w-10 flex-shrink-0 rounded-md border border-gray-100 object-cover transition-all duration-500 group-hover:scale-105 group-hover:border-gray-200 group-hover:shadow-md group-hover:shadow-gray-900/10"
                                style={{ transitionTimingFunction: 'var(--ease-spring)' }}
                            />
                        )}
                        <div className="flex flex-col gap-1 min-w-0">
                            <h3 className="text-base font-medium text-gray-900">
                                <span className="sweep">{project.title}</span>
                            </h3>
                            <p className="text-sm text-gray-600 leading-relaxed transition-colors duration-300 group-hover:text-gray-800">
                                {project.desc}
                            </p>
                        </div>
                    </div>

                    {link && (
                        <TbArrowUpRight
                            className="relative mt-1 flex-shrink-0 text-lg text-gray-400 transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:text-gray-900"
                            style={{ transitionTimingFunction: 'var(--ease-spring)' }}
                        />
                    )}
                </CardTag>

                {user && (
                    <button
                        onClick={() => navigate(`/show-projects/edit/${project._id}`)}
                        aria-label={`Edit ${project.title}`}
                        className="absolute top-3 right-8 z-10 rounded p-1.5 text-xs text-white bg-gray-800 transition-all duration-300 hover:bg-gray-700 hover:scale-110 focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                        style={{ transitionTimingFunction: 'var(--ease-spring)' }}
                    >
                        <FiEdit className="text-xs" />
                    </button>
                )}
            </Reveal>
        );
    };

    const renderGroup = (title, items, emptyText, delay) => (
        <div className="flex flex-col gap-5">
            <Reveal as="h2" delay={delay} className="text-xl font-semibold text-gray-900">
                {title}
            </Reveal>

            {loading ? (
                <ProjectSkeleton />
            ) : (
                <ul className="flex flex-col divide-y divide-gray-100 border-y border-gray-100">
                    {items.length > 0 ? (
                        items.map(renderProject)
                    ) : (
                        <li className="py-4 text-sm text-gray-500">{emptyText}</li>
                    )}
                </ul>
            )}
        </div>
    );

    return (
        <section className="flex flex-col gap-8">
            {renderGroup('Tools I have built', builtProjects, 'MOR project will appear here.', 0)}
            {/* Hidden for now — uncomment to show the "Tools I am building" section again */}
            {/* {renderGroup('Tools I am building', buildingProjects, 'New tools will be uploaded here later.', 60)} */}
            {renderGroup('Pet projects', petProjects, 'Pet projects will appear here.', 120)}
        </section>
    );
}
