const Prompt = require("../models/Prompt");

const createPrompt = async(req,res)=>{
    try{
        const { name, message,key } = req.body;
        const isExist = await Prompt.findOne({ key })
        if(isExist) return res.status(400).json({ status : false, message : "Prompt exists with the same name" })
        if(!name || !message || !key) return res.status(400).json({ status : false, message : "name, message and key is required!"})
        const prompt = await Prompt.create({ name, message, key, default : message })
        return res.status(201).json({ 
            status : true,
            data : prompt,
            message : `${name} Prompt created successfully!`
        })
    }catch(error){
        console.log("error", error.message)
        if (error.name === 'CastError') {
            return res.status(400).json({
                status: false,
                error: `Invalid ${error.path}: ${error.value}`
            });
        }
        res.status(500).json({
            status: false,
            error: 'Server Error',
            message : error?.message
        });
    }
}

const getPrompts = async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
        
      const query = {};
      if(req.query.status){
        query.status = req.query.status
      }

      const [total, prompts] = await Promise.all([
        Prompt.countDocuments(),
        Prompt.find({})
          .skip(skip)
          .limit(limit)
          .sort({ createdAt: -1 }) // optional: latest first
      ]);
  
      return res.status(200).json({
        status: true,
        data: prompts,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      });
  
    } catch (error) {
      return res.status(500).json({
        status: false,
        error: 'Server Error'
      });
    }
};

const getPrompt = async(req,res)=>{
    try{
        const {id} = req.params
        const prompt = await Prompt.findById(id)
        if(!prompt) return res.status(400).json({ status : true, message : "Prompt not found"})
        
            return res.status(200).json({
                status : true,
                data : prompt
            })
    }catch(error){
        if (error.name === 'CastError') {
            return res.status(400).json({
                status: false,
                error: `Invalid ${error.path}: ${error.value}`
            });
        }
        res.status(500).json({
            status: false,
            error: 'Server Error'
        });
    }
}

const editPrompt = async (req, res) => {
    try {
      const { id } = req.params;
  
      const prompt = await Prompt.findById(id);
      if (!prompt) {
        return res.status(404).json({ status: false, message: "Prompt not found" });
      }
      if(req.body.default) delete req.body.default;
      const updatedPrompt = await Prompt.findByIdAndUpdate(id, req.body, { new: true });
  
      return res.status(200).json({
        status: true,
        data: updatedPrompt,
        message: "Prompt updated successfully"
      });
  
    } catch (error) {
      return res.status(500).json({
        status: false,
        error: 'Server Error'
      });
    }
  };

const deletePrompt = async (req, res) => {
try {
    const { id } = req.params;

    const prompt = await Prompt.findById(id);
    if (!prompt) {
    return res.status(404).json({
        status: false,
        message: "Prompt not found"
    });
    }

    await Prompt.findByIdAndDelete(id);

    return res.status(200).json({
    status: true,
    message: "Prompt deleted successfully"
    });

} catch (error) {
    return res.status(500).json({
    status: false,
    error: "Server Error"
    });
}
};

const totalPrompt = async(req,res)=>{
    try{
        const total = await Prompt.countDocuments()
            return res.status(200).json({
                status : true,
                data : {
                    total : total ?? 0
                }
            })
    }catch(error){
        if (error.name === 'CastError') {
            return res.status(400).json({
                status: false,
                error: `Invalid ${error.path}: ${error.value}`
            });
        }
        res.status(500).json({
            status: false,
            error: 'Server Error'
        });
    }
}

  
module.exports = {
    createPrompt,
    getPrompts,
    getPrompt,
    deletePrompt,
    editPrompt,
    totalPrompt
}