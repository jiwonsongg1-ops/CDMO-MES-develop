import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  Modal,
  Badge
} from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faEdit,
  faTrash,
  faGripLines,
  faSave,
  faTimes
} from '@fortawesome/free-solid-svg-icons';
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult
} from '@hello-pangea/dnd';
import MainLayout from '../components/layout/MainLayout';
import * as recipeApi from '../api/recipeApi';
import type { RecipeDto, ProcessDto, Company, Project, Product } from '../api/recipeApi';

const RecipeManagement: React.FC = () => {
  // --- States for Dropdowns ---
  const [companies, setCompanies] = useState<Company[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [selectedCompanyId, setSelectedCompanyId] = useState<number | ''>('');
  const [selectedProjectId, setSelectedProjectId] = useState<number | ''>('');
  const [selectedProductId, setSelectedProductId] = useState<number | ''>('');

  // --- States for Recipe List ---
  const [recipes, setRecipes] = useState<RecipeDto[]>([]);

  // --- States for Modal ---
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [form, setForm] = useState<RecipeDto>({
    name: '',
    description: '',
    targetQuantity: 0,
    unit: '',
    version: '1.0',
    status: 'DRAFT',
    isActive: true,
    productId: 0,
    processes: []
  });

  // --- Initial Data Load ---
  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const res = await recipeApi.getCompanies();
      setCompanies(res.data);
    } catch (err) {
      console.error('Failed to fetch companies', err);
    }
  };

  const fetchProjects = async (companyId: number) => {
    try {
      const res = await recipeApi.getProjectsByCompany(companyId);
      setProjects(res.data);
    } catch (err) {
      console.error('Failed to fetch projects', err);
    }
  };

  const fetchProducts = async (projectId: number) => {
    try {
      const res = await recipeApi.getProductsByProject(projectId);
      setProducts(res.data);
    } catch (err) {
      console.error('Failed to fetch products', err);
    }
  };

  const fetchRecipes = async (productId: number) => {
    try {
      const res = await recipeApi.getRecipesByProduct(productId);
      setRecipes(res.data);
    } catch (err) {
      console.error('Failed to fetch recipes', err);
    }
  };

  // --- Dropdown Change Handlers ---
  const handleCompanyChange = (e: React.ChangeEvent<any>) => {
    const val = e.target.value ? Number(e.target.value) : '';
    setSelectedCompanyId(val);
    setSelectedProjectId(''); // Reset child
    setSelectedProductId(''); // Reset child
    setProjects([]);
    setProducts([]);
    setRecipes([]);
    if (val) fetchProjects(val);
  };

  const handleProjectChange = (e: React.ChangeEvent<any>) => {
    const val = e.target.value ? Number(e.target.value) : '';
    setSelectedProjectId(val);
    setSelectedProductId(''); // Reset child
    setProducts([]);
    setRecipes([]);
    if (val) fetchProducts(val);
  };

  const handleProductChange = (e: React.ChangeEvent<any>) => {
    const val = e.target.value ? Number(e.target.value) : '';
    setSelectedProductId(val);
    setRecipes([]);
    if (val) fetchRecipes(val);
  };

  // --- Recipe CRUD Handlers ---
  const handleCreate = () => {
    if (!selectedProductId) {
      alert('Please select a product first.');
      return;
    }
    setIsEdit(false);
    setForm({
      name: '',
      description: '',
      targetQuantity: 0,
      unit: '',
      version: '1.0',
      status: 'DRAFT',
      isActive: true,
      productId: Number(selectedProductId),
      processes: []
    });
    setShowModal(true);
  };

  const handleEdit = (recipe: RecipeDto) => {
    setIsEdit(true);
    setForm({ ...recipe });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this recipe?')) return;
    try {
      await recipeApi.deleteRecipe(id);
      if (selectedProductId) fetchRecipes(Number(selectedProductId));
    } catch (err) {
      console.error('Failed to delete recipe', err);
    }
  };

  const handleSave = async () => {
    // Basic Validation
    if (!form.name || !form.version || form.targetQuantity <= 0 || !form.unit) {
      alert('Please fill in all required fields.');
      return;
    }

    try {
      if (isEdit && form.id) {
        await recipeApi.updateRecipe(form.id, form);
      } else {
        await recipeApi.createRecipe(form);
      }
      setShowModal(false);
      if (selectedProductId) fetchRecipes(Number(selectedProductId));
    } catch (err) {
      console.error('Failed to save recipe', err);
    }
  };

  // --- Process Handlers ---
  const addProcess = () => {
    const newProcess: ProcessDto = {
      name: '',
      stepOrder: form.processes.length + 1,
      description: '',
      temp: 0,
      ph: 7.0,
      time: '00:00'
    };
    setForm({
      ...form,
      processes: [...form.processes, newProcess]
    });
  };

  const removeProcess = (index: number) => {
    const updated = form.processes.filter((_, i) => i !== index).map((p, i) => ({
      ...p,
      stepOrder: i + 1
    }));
    setForm({ ...form, processes: updated });
  };

  const handleProcessChange = (index: number, field: keyof ProcessDto, value: any) => {
    const updated = [...form.processes];
    updated[index] = { ...updated[index], [field]: value };
    setForm({ ...form, processes: updated });
  };

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(form.processes);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const updated = items.map((item, index) => ({
      ...item,
      stepOrder: index + 1
    }));

    setForm({ ...form, processes: updated });
  };

  return (
    <MainLayout>
      <Container fluid className="px-0">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold mb-0 text-dark">Recipe Management</h2>
          <Button variant="primary" onClick={handleCreate} className="shadow-sm">
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            Create Recipe
          </Button>
        </div>

        {/* Filter Section */}
        <Card className="border-0 shadow-sm mb-4">
          <Card.Body>
            <Row className="g-3">
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="small fw-bold text-muted text-uppercase">Company</Form.Label>
                  <Form.Select value={selectedCompanyId} onChange={handleCompanyChange}>
                    <option value="">Select Company</option>
                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="small fw-bold text-muted text-uppercase">Project</Form.Label>
                  <Form.Select
                    value={selectedProjectId}
                    onChange={handleProjectChange}
                    disabled={!selectedCompanyId}
                  >
                    <option value="">Select Project</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="small fw-bold text-muted text-uppercase">Product</Form.Label>
                  <Form.Select
                    value={selectedProductId}
                    onChange={handleProductChange}
                    disabled={!selectedProjectId}
                  >
                    <option value="">Select Product</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Recipe List */}
        <Card className="border-0 shadow-sm">
          <Card.Body className="p-0">
            <Table hover responsive className="mb-0 align-middle">
              <thead className="bg-light">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="py-3">Name</th>
                  <th className="py-3">Version</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Target Quantity</th>
                  <th className="py-3 text-center">Active</th>
                  <th className="py-3 text-end px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recipes.length > 0 ? (
                  recipes.map((r, i) => (
                    <tr key={r.id}>
                      <td className="px-4">{i + 1}</td>
                      <td className="fw-semibold">{r.name}</td>
                      <td>{r.version}</td>
                      <td>
                        <Badge bg={
                          r.status === 'APPROVED' ? 'success' :
                          r.status === 'REVIEW' ? 'warning' : 'secondary'
                        }>
                          {r.status}
                        </Badge>
                      </td>
                      <td>{r.targetQuantity} {r.unit}</td>
                      <td className="text-center">
                        <Badge bg={r.isActive ? 'info' : 'light'} text={r.isActive ? 'white' : 'dark'}>
                          {r.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="text-end px-4">
                        <Button variant="outline-primary" size="sm" className="me-2" onClick={() => handleEdit(r)}>
                          <FontAwesomeIcon icon={faEdit} />
                        </Button>
                        <Button variant="outline-danger" size="sm" onClick={() => r.id && handleDelete(r.id)}>
                          <FontAwesomeIcon icon={faTrash} />
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-5 text-muted">
                      {selectedProductId ? 'No recipes found for this product.' : 'Please select a product to view recipes.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </Container>

      {/* Recipe Create/Edit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="xl" centered scrollable>
        <Modal.Header closeButton className="bg-light">
          <Modal.Title className="fw-bold">
            {isEdit ? 'Edit Recipe' : 'Create New Recipe'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="bg-light">
          <Row className="g-3 mb-4">
            <Col md={8}>
              <Card className="border-0 shadow-sm">
                <Card.Body>
                  <h6 className="fw-bold mb-3">General Information</h6>
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="small fw-bold">Recipe Name *</Form.Label>
                        <Form.Control
                          value={form.name}
                          onChange={e => setForm({...form, name: e.target.value})}
                          placeholder="Enter recipe name"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label className="small fw-bold">Version *</Form.Label>
                        <Form.Control
                          value={form.version}
                          onChange={e => setForm({...form, version: e.target.value})}
                          placeholder="1.0"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label className="small fw-bold">Status</Form.Label>
                        <Form.Select
                          value={form.status}
                          onChange={e => setForm({...form, status: e.target.value as any})}
                        >
                          <option value="DRAFT">DRAFT</option>
                          <option value="REVIEW">REVIEW</option>
                          <option value="APPROVED">APPROVED</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label className="small fw-bold">Target Quantity *</Form.Label>
                        <Form.Control
                          type="number"
                          value={form.targetQuantity}
                          onChange={e => setForm({...form, targetQuantity: Number(e.target.value)})}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label className="small fw-bold">Unit *</Form.Label>
                        <Form.Control
                          value={form.unit}
                          onChange={e => setForm({...form, unit: e.target.value})}
                          placeholder="e.g. L, kg"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={4} className="d-flex align-items-end">
                      <Form.Check
                        type="checkbox"
                        id="active-check"
                        label="Is Active"
                        className="mb-2 fw-bold"
                        checked={form.isActive}
                        onChange={e => setForm({...form, isActive: e.target.checked})}
                      />
                    </Col>
                    <Col md={12}>
                      <Form.Group>
                        <Form.Label className="small fw-bold">Description</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={2}
                          value={form.description}
                          onChange={e => setForm({...form, description: e.target.value})}
                          placeholder="Recipe description..."
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="border-0 shadow-sm h-100">
                <Card.Body className="d-flex flex-column justify-content-center align-items-center text-center">
                  <div className="bg-light rounded-circle p-4 mb-3">
                    <FontAwesomeIcon icon={faSave} size="3x" className="text-primary" />
                  </div>
                  <h6 className="fw-bold">Ready to Save?</h6>
                  <p className="small text-muted mb-0">Ensure all mandatory fields marked with * are filled correctly before saving.</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Process Grid */}
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white py-3 d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0">Process Sequence</h6>
              <Button variant="outline-primary" size="sm" onClick={addProcess}>
                <FontAwesomeIcon icon={faPlus} className="me-2" />
                Add Process
              </Button>
            </Card.Header>
            <Card.Body className="p-0">
              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="processes">
                  {(provided) => (
                    <Table hover responsive className="mb-0 align-middle border-top-0">
                      <thead className="bg-light small fw-bold">
                        <tr>
                          <th style={{ width: '40px' }}></th>
                          <th style={{ width: '60px' }}>Step</th>
                          <th>Process Name</th>
                          <th>Temp (°C)</th>
                          <th>pH</th>
                          <th>Time</th>
                          <th>Description</th>
                          <th className="text-end" style={{ width: '80px' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody {...provided.droppableProps} ref={provided.innerRef}>
                        {form.processes.map((p, index) => (
                          <Draggable key={index} draggableId={`process-${index}`} index={index}>
                            {(provided) => (
                              <tr
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                className="bg-white"
                              >
                                <td {...provided.dragHandleProps}>
                                  <FontAwesomeIcon icon={faGripLines} className="text-muted" />
                                </td>
                                <td className="text-center fw-bold">{p.stepOrder}</td>
                                <td>
                                  <Form.Control
                                    size="sm"
                                    value={p.name}
                                    onChange={e => handleProcessChange(index, 'name', e.target.value)}
                                  />
                                </td>
                                <td style={{ width: '100px' }}>
                                  <Form.Control
                                    size="sm"
                                    type="number"
                                    value={p.temp}
                                    onChange={e => handleProcessChange(index, 'temp', Number(e.target.value))}
                                  />
                                </td>
                                <td style={{ width: '100px' }}>
                                  <Form.Control
                                    size="sm"
                                    type="number"
                                    step="0.1"
                                    value={p.ph}
                                    onChange={e => handleProcessChange(index, 'ph', Number(e.target.value))}
                                  />
                                </td>
                                <td style={{ width: '120px' }}>
                                  <Form.Control
                                    size="sm"
                                    value={p.time}
                                    onChange={e => handleProcessChange(index, 'time', e.target.value)}
                                    placeholder="HH:mm"
                                  />
                                </td>
                                <td>
                                  <Form.Control
                                    size="sm"
                                    value={p.description}
                                    onChange={e => handleProcessChange(index, 'description', e.target.value)}
                                  />
                                </td>
                                <td className="text-end">
                                  <Button variant="link" className="text-danger p-0" onClick={() => removeProcess(index)}>
                                    <FontAwesomeIcon icon={faTrash} />
                                  </Button>
                                </td>
                              </tr>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                        {form.processes.length === 0 && (
                          <tr>
                            <td colSpan={8} className="text-center py-4 text-muted small">
                              No processes added. Click "Add Process" to start.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </Table>
                  )}
                </Droppable>
              </DragDropContext>
            </Card.Body>
          </Card>
        </Modal.Body>
        <Modal.Footer className="bg-light">
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            <FontAwesomeIcon icon={faTimes} className="me-2" />
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            <FontAwesomeIcon icon={faSave} className="me-2" />
            {isEdit ? 'Update Recipe' : 'Save Recipe'}
          </Button>
        </Modal.Footer>
      </Modal>
    </MainLayout>
  );
};

export default RecipeManagement;
