import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Camera, Upload, AlertTriangle, Building, Lightbulb, Car, Droplets, Trash2, CheckCircle, X, Loader } from 'lucide-react'

const ReportIssue = () => {
  const [formData, setFormData] = useState({
    category: '',
    department: '',
    description: '',
    location: '',
    latitude: null,
    longitude: null,
    images: [],
    priority: 'medium'
  })

  const [locationMethod, setLocationMethod] = useState('gps')
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState(false)

  // Issue categories with department mapping
  const issueCategories = {
    'Road Issues': {
      department: 'PWD',
      icon: Car,
      color: 'from-purple-500 to-pink-500',
      subcategories: ['Potholes', 'Damaged Roads', 'Road Blockage', 'Missing Signs']
    },
    'Street Lights': {
      department: 'CESC',
      icon: Lightbulb,
      color: 'from-yellow-500 to-orange-500',
      subcategories: ['Broken Lights', 'Outages', 'Flickering Lights', 'Missing Poles']
    },
    'Water Supply': {
      department: 'MCC',
      icon: Droplets,
      color: 'from-blue-500 to-cyan-500',
      subcategories: ['No Water', 'Low Pressure', 'Leakage', 'Contaminated Water']
    },
    'Waste Management': {
      department: 'MCC',
      icon: Trash2,
      color: 'from-green-500 to-teal-500',
      subcategories: ['Garbage Overflow', 'Missed Collection', 'Illegal Dumping', 'Smell Issues']
    },
    'Drainage Issues': {
      department: 'MCC',
      icon: Droplets,
      color: 'from-blue-500 to-indigo-500',
      subcategories: ['Blocked Drains', 'Flooding', 'Sewage Backup', 'Broken Covers']
    },
    'Public Infrastructure': {
      department: 'PWD',
      icon: Building,
      color: 'from-purple-500 to-pink-500',
      subcategories: ['Damaged Sidewalks', 'Broken Benches', 'Missing Railings', 'Damaged Bridges']
    }
  }

  // Get current location
  const getCurrentLocation = () => {
    setIsLoading(true)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            location: `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`
          }))
          setIsLoading(false)
        },
        (error) => {
          setErrors(prev => ({ ...prev, location: 'Unable to get location. Please try manual input.' }))
          setIsLoading(false)
        }
      )
    } else {
      setErrors(prev => ({ ...prev, location: 'Geolocation is not supported by this browser.' }))
      setIsLoading(false)
    }
  }

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    
    if (name === 'category') {
      const selectedCategory = issueCategories[value]
      setFormData(prev => ({
        ...prev,
        category: value,
        department: selectedCategory.department,
        description: ''
      }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  // Handle image upload
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files)
    if (files.length + formData.images.length > 3) {
      setErrors(prev => ({ ...prev, images: 'Maximum 3 images allowed' }))
      return
    }
    
    const newImages = files.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }))
    
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...newImages]
    }))
  }

  // Remove image
  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
  }

  // Validate form
  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.category) newErrors.category = 'Please select an issue category'
    if (!formData.description.trim()) newErrors.description = 'Please provide a description'
    if (formData.description.trim().length < 10) newErrors.description = 'Description must be at least 10 characters'
    if (!formData.location && !formData.latitude) newErrors.location = 'Please provide a location'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setIsLoading(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      setSuccess(true)
      setFormData({
        category: '',
        department: '',
        description: '',
        location: '',
        latitude: null,
        longitude: null,
        images: [],
        priority: 'medium'
      })
      
      // Reset after 3 seconds
      setTimeout(() => setSuccess(false), 3000)
      
    } catch (error) {
      setErrors(prev => ({ ...prev, submit: 'Failed to submit issue. Please try again.' }))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Report a New Issue</h1>
          <p className="text-lg text-gray-600">Help us make your city better by reporting civic issues</p>
        </motion.div>

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg"
          >
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              <span>Issue reported successfully! We'll notify you when it's resolved.</span>
            </div>
          </motion.div>
        )}

        <motion.form
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          onSubmit={handleSubmit}
          className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-xl"
        >
          {/* Issue Category */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Issue Category *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(issueCategories).map(([category, details]) => {
                const IconComponent = details.icon
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleInputChange({ target: { name: 'category', value: category } })}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                      formData.category === category
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br ${details.color} mb-2`}>
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-gray-900">{category}</div>
                      <div className="text-sm text-gray-600">Department: {details.department}</div>
                    </div>
                  </button>
                )
              })}
            </div>
            {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
          </div>

          {/* Department (Auto-selected) */}
          {formData.department && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assigned Department
              </label>
              <div className="p-3 bg-gray-100 rounded-lg">
                <span className="font-medium text-gray-900">{formData.department}</span>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="mb-6">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe the issue in detail..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
          </div>

          {/* Location Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location *
            </label>
            <div className="space-y-4">
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setLocationMethod('gps')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    locationMethod === 'gps' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  Use GPS
                </button>
                <button
                  type="button"
                  onClick={() => setLocationMethod('manual')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    locationMethod === 'manual' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  Manual Address
                </button>
              </div>

              {locationMethod === 'gps' && (
                <div>
                  <button
                    type="button"
                    onClick={getCurrentLocation}
                    disabled={isLoading}
                    className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
                  >
                    {isLoading ? <Loader className="w-4 h-4 animate-spin" /> : 'Get Current Location'}
                  </button>
                  {formData.location && (
                    <div className="mt-2 p-3 bg-green-50 rounded-lg">
                      <p className="text-sm text-green-800">Location: {formData.location}</p>
                    </div>
                  )}
                </div>
              )}

              {locationMethod === 'manual' && (
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="Enter address or landmark"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              )}
              {errors.location && <p className="mt-1 text-sm text-red-600">{errors.location}</p>}
            </div>
          </div>

          {/* Image Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Photos (Optional - Max 3)
            </label>
            <div className="space-y-4">
              <div className="flex items-center justify-center w-full">
                <label className="w-full flex flex-col items-center px-6 py-4 bg-white border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:bg-gray-50">
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">Click to upload images</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {formData.images.length > 0 && (
                <div className="grid grid-cols-3 gap-4">
                  {formData.images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image.preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {errors.images && <p className="mt-1 text-sm text-red-600">{errors.images}</p>}
            </div>
          </div>

          {/* Priority */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority Level
            </label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <Loader className="w-5 h-5 mr-2 animate-spin" />
                Submitting...
              </span>
            ) : (
              <span className="flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Report Issue
              </span>
            )}
          </button>

          {errors.submit && <p className="mt-2 text-sm text-red-600">{errors.submit}</p>}
        </motion.form>
      </div>
    </div>
  )
}

export default ReportIssue
