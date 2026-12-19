import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ProjectCarousel from './ProjectCarousel';
// Icons: save, back arrow, upload (for the "Add images" box) and X (for the remove-image button)
import { FiSave, FiArrowLeft, FiUpload, FiX } from 'react-icons/fi';
import { toast, Toaster } from 'react-hot-toast';
// --- Firebase image upload ---
// The Firebase Storage instance set up in src/config/firebaseConfig.js
import { storage } from '@/config/firebaseConfig';
// ref: points to a file location in the bucket; uploadBytes: uploads the file; getDownloadURL: gets its public URL
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
// Makes a random unique id, used as the file name so two uploads never overwrite each other
import { v4 as uuidv4 } from 'uuid';

export default function EditProject() {
  const [project, setProject] = useState(null);
  const { projectId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const response = await axios.get(`https://backport-backend.vercel.app/api/showprojects/${projectId}`);
        setProject(response.data);
      } catch {
        toast.error('Failed to load project.');
      }
    };
    fetchProject();
  }, [projectId]);

  // Leaves the edit page and returns to wherever the user came from
  const goBack = () => {
    // React Router stores the position in its history as "idx". Above 0 means the user reached
    // this page from another page of the app in this tab (e.g. the home page), so go back one step
    if (window.history.state?.idx > 0) {
      navigate(-1);
    // window.opener is set when another page opened this tab with window.open (the projects list does).
    // That page is still open in its own tab, so close this one. The browser allows it because a script opened the tab
    } else if (window.opener) {
      // Reload the projects list in the other tab so it shows the edited data, then close this tab
      window.opener.location.reload();
      window.close();
    // Opened directly (pasted URL, bookmark, refresh): there is nowhere to go back to, so go to the projects list
    } else {
      navigate('/show-projects');
    }
  };

  const handleUpdate = async () => {
    try {
      await axios.put(`https://backport-backend.vercel.app/api/showprojects/${projectId}`, project);
      toast.success('Project updated!');
      // Wait 1 second so the "Project updated!" toast can be seen, then go back
      setTimeout(goBack, 1000);
    } catch {
      toast.error('Failed to update project.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProject({ ...project, [name]: value });
  };

  // Runs when the user picks one or more images in the file input
  const handleImageUpload = (e) => {
    // e.target.files is a FileList (not a real array), so turn it into an array; use [] if nothing was picked
    const files = Array.from(e.target.files || []);
    // Upload each picked file on its own
    files.forEach((file) => {
      // Where the file goes in Firebase Storage: the "projects" folder, with a unique random name
      const storageRef = ref(storage, `projects/${uuidv4()}`);
      // Upload the file's bytes to that location
      uploadBytes(storageRef, file)
        // When the upload finishes, ask Firebase for the file's public download URL
        .then((snap) => getDownloadURL(snap.ref))
        // Add that URL to the end of project.images. The updater form (prev) => ... always uses the
        // latest state, so several uploads finishing at the same time don't overwrite each other
        .then((url) => setProject((prev) => ({ ...prev, images: [...(prev.images || []), url] })))
        // If the upload or the URL lookup fails, show an error toast
        .catch(() => toast.error('Error uploading image.'));
    });
  };

  // Removes one image (by its URL) from the project's image list.
  // This only updates the form; it is saved when "Save Changes" is clicked. The file stays in Firebase Storage.
  const handleRemoveImage = (url) => {
    // Keep every image except the one whose URL matches
    setProject((prev) => ({ ...prev, images: prev.images.filter((img) => img !== url) }));
  };

  // Runs when the user picks a logo file. Uploads it and puts its URL in project.logo
  const handleLogoChange = (e) => {
    // Only one logo, so take the first picked file (?. avoids a crash if files is missing)
    const file = e.target.files?.[0];
    // Stop if the user closed the picker without choosing a file
    if (!file) return;
    // Clear the input so picking the same file again still triggers onChange
    e.target.value = '';
    // Save it in the "project-logos" folder (same folder the Add Project form uses), with a unique name
    const storageRef = ref(storage, `project-logos/${uuidv4()}`);
    // Upload the file
    uploadBytes(storageRef, file)
      // When the upload finishes, get the file's public URL
      .then((snap) => getDownloadURL(snap.ref))
      .then((url) => {
        // Replace the old logo URL with the new one (saved when "Save Changes" is clicked)
        setProject((prev) => ({ ...prev, logo: url }));
        // Tell the user it worked and that they still need to save
        toast.success('Logo uploaded. Click "Save Changes" to keep it.');
      })
      // If the upload or URL lookup fails, show an error
      .catch(() => toast.error('Error uploading logo.'));
  };

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-gray-400">
          <span className="w-8 h-8 border-2 border-gray-300 border-t-indigo-500 rounded-full animate-spin" />
          <p className="text-sm">Loading project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <Toaster position="top-right" />
      <div className="max-w-3xl mx-auto">
        {/* Image manager: shows the current images and lets you add or remove them */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
          {/* Section heading */}
          <label className="block text-sm font-medium text-gray-700 mb-3">Project Images</label>
          {/* Row of thumbnails that wraps onto new lines */}
          <div className="flex flex-wrap gap-3 mb-4">
            {/* One thumbnail per image URL; || [] stops a crash if the project has no images field */}
            {(project.images || []).map((img) => (
              // The URL is unique, so it works as React's key
              <div key={img} className="relative h-20 w-20 rounded-lg overflow-hidden border border-gray-200">
                {/* The image, cropped to fill the 80x80 box */}
                <img src={img} alt="" className="h-full w-full object-cover" />
                {/* Small X button in the top-right corner that removes this image.
                    type="button" so it never acts as a form submit button */}
                <button type="button" onClick={() => handleRemoveImage(img)}
                  className="absolute top-1 right-1 bg-white/90 rounded-full w-5 h-5 flex items-center justify-center hover:bg-red-500 hover:text-white">
                  <FiX className="text-xs" />
                </button>
              </div>
            ))}
          </div>
          {/* Dashed "Add images" box. It is a <label>, so clicking anywhere on it opens the hidden file input inside */}
          <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl p-4 cursor-pointer hover:border-indigo-400">
            <FiUpload /> <span className="text-sm text-gray-500">Add images</span>
            {/* Hidden file picker: images only, several at once; calls handleImageUpload when files are chosen */}
            <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
          </label>
        </div>
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={goBack}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100 text-gray-600 transition"
          >
            <FiArrowLeft />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Edit Project</h1>
            <p className="text-sm text-gray-500">{project.title}</p>
          </div>
        </div>

        {/* Image Carousel */}
        {project.images && project.images.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden mb-6">
            <ProjectCarousel images={project.images} title={project.title} />
          </div>
        )}

        {/* Edit Form */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 flex flex-col gap-5">
          {/* Project logo: shows the current logo with a remove button, and lets you upload a new one */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Project Logo</label>
            <div className="flex items-center gap-4">
              {/* Current logo preview, only shown if the project has a logo */}
              {project.logo && (
                <div className="relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden border-2 border-indigo-500">
                  <img src={project.logo} alt="Project logo" className="h-full w-full object-cover" />
                  {/* X button: clears the logo (an empty string means "no logo"; the home page then hides it) */}
                  <button
                    type="button"
                    onClick={() => setProject((prev) => ({ ...prev, logo: '' }))}
                    className="absolute top-1 right-1 bg-white/90 text-gray-700 rounded-full w-5 h-5 flex items-center justify-center hover:bg-red-500 hover:text-white transition"
                  >
                    <FiX className="text-xs" />
                  </button>
                </div>
              )}
              {/* Dashed upload box. Being a <label>, clicking it opens the hidden file input inside */}
              <label className="flex-1 flex flex-col items-center justify-center gap-1 border-2 border-dashed border-gray-300 rounded-xl p-4 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition">
                <FiUpload className="text-xl text-gray-400" />
                {/* Text changes depending on whether there is already a logo */}
                <span className="text-sm text-gray-500">{project.logo ? 'Replace logo' : 'Upload logo'}</span>
                {/* Hidden file picker: one image only; calls handleLogoChange when a file is chosen */}
                <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea
              name="desc"
              value={project.desc}
              onChange={handleInputChange}
              rows={5}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Project Type</label>
            <select
              name="projectType"
              value={project.projectType || 'building'}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            >
              <option value="building">Tools I am building</option>
              <option value="built">Tools I have built</option>
              <option value="pet">Pet projects</option>
            </select>
            <p className="text-xs text-gray-400 mt-1">Controls which section this shows under on the home page</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tags</label>
            <input
              type="text"
              name="tags"
              value={project.tags}
              onChange={handleInputChange}
              placeholder="e.g. React, Node.js"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            />
            <p className="text-xs text-gray-400 mt-1">Separate tags with commas</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Live Project URL</label>
            <input
              type="url"
              name="projlink"
              value={project.projlink}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">GitHub URL</label>
            <input
              type="url"
              name="githublink"
              value={project.githublink || ''}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            />
          </div>

          <button
            onClick={handleUpdate}
            className="mt-2 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
          >
            <FiSave />
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
